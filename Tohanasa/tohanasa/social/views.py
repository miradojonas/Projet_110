from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db.models import Q
from .models import Friendship, Message, Post, PostLike, Comment
from .serializers import (
    FriendshipSerializer, MessageSerializer, PostSerializer,
    CommentSerializer, UserSerializer
)


# --- Posts ----------------------------------------------------------------

class PostListCreateView(generics.ListCreateAPIView):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        friend_ids = User.objects.filter(
            Q(sent_friendships__receiver=user, sent_friendships__status='accepted') |
            Q(received_friendships__sender=user, received_friendships__status='accepted')
        ).values_list('id', flat=True)
        return Post.objects.filter(Q(author=user) | Q(author_id__in=friend_ids))

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Post.objects.filter(author=self.request.user)


# --- Amis -----------------------------------------------------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def friends_list(request):
    user = request.user
    friends = User.objects.filter(
        Q(sent_friendships__receiver=user, sent_friendships__status='accepted') |
        Q(received_friendships__sender=user, received_friendships__status='accepted')
    ).distinct()
    serializer = UserSerializer(friends, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def friend_requests(request):
    requests_qs = Friendship.objects.filter(receiver=request.user, status='pending')
    serializer = FriendshipSerializer(requests_qs, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_friend_request(request, user_id):
    try:
        receiver = User.objects.get(id=user_id)
        if receiver == request.user:
            return Response({'error': "Vous ne pouvez pas vous envoyer une demande d'ami"},
                            status=status.HTTP_400_BAD_REQUEST)
        existing = Friendship.objects.filter(
            Q(sender=request.user, receiver=receiver) |
            Q(sender=receiver, receiver=request.user)
        ).first()
        if existing:
            return Response({'error': "Une demande d'ami existe deja"},
                            status=status.HTTP_400_BAD_REQUEST)
        friendship = Friendship.objects.create(sender=request.user, receiver=receiver)
        serializer = FriendshipSerializer(friendship)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except User.DoesNotExist:
        return Response({'error': 'Utilisateur introuvable'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_friend_request(request, request_id):
    try:
        friendship = Friendship.objects.get(id=request_id, receiver=request.user, status='pending')
        friendship.status = 'accepted'
        friendship.save()
        serializer = FriendshipSerializer(friendship)
        return Response(serializer.data)
    except Friendship.DoesNotExist:
        return Response({'error': "Demande d'ami introuvable"}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def decline_friend_request(request, request_id):
    try:
        friendship = Friendship.objects.get(id=request_id, receiver=request.user, status='pending')
        friendship.status = 'declined'
        friendship.save()
        serializer = FriendshipSerializer(friendship)
        return Response(serializer.data)
    except Friendship.DoesNotExist:
        return Response({'error': "Demande d'ami introuvable"}, status=status.HTTP_404_NOT_FOUND)


# --- Messages -------------------------------------------------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def conversations(request):
    user = request.user
    all_messages = Message.objects.filter(Q(sender=user) | Q(receiver=user))
    user_ids = set()
    for msg in all_messages.values('sender', 'receiver'):
        user_ids.add(msg['sender'])
        user_ids.add(msg['receiver'])
    user_ids.discard(user.id)
    conversation_users = User.objects.filter(id__in=user_ids)
    result = []
    for other in conversation_users:
        last_message = Message.objects.filter(
            Q(sender=other, receiver=user) | Q(sender=user, receiver=other)
        ).order_by('-created_at').first()
        unread_count = Message.objects.filter(sender=other, receiver=user, is_read=False).count()
        result.append({
            'user': UserSerializer(other).data,
            'last_message': MessageSerializer(last_message).data if last_message else None,
            'unread_count': unread_count
        })
    return Response(result)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def messages_with_user(request, user_id):
    try:
        other_user = User.objects.get(id=user_id)
        msgs = Message.objects.filter(
            Q(sender=request.user, receiver=other_user) |
            Q(sender=other_user, receiver=request.user)
        ).order_by('created_at')
        # Marquer les messages recus comme lus
        Message.objects.filter(sender=other_user, receiver=request.user, is_read=False).update(is_read=True)
        serializer = MessageSerializer(msgs, many=True)
        return Response(serializer.data)
    except User.DoesNotExist:
        return Response({'error': 'Utilisateur introuvable'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_message(request, user_id):
    try:
        receiver = User.objects.get(id=user_id)
        content = request.data.get('content', '').strip()
        if not content:
            return Response({'error': 'Le contenu du message est requis'},
                            status=status.HTTP_400_BAD_REQUEST)
        message = Message.objects.create(sender=request.user, receiver=receiver, content=content)
        serializer = MessageSerializer(message)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except User.DoesNotExist:
        return Response({'error': 'Utilisateur introuvable'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_messages_read(request, user_id):
    count = Message.objects.filter(sender_id=user_id, receiver=request.user, is_read=False).update(is_read=True)
    return Response({'message': f'{count} messages marques comme lus'})


# --- Likes & Commentaires ------------------------------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_like(request, post_id):
    try:
        post = Post.objects.get(id=post_id)
        like, created = PostLike.objects.get_or_create(user=request.user, post=post)
        if not created:
            like.delete()
            return Response({'liked': False, 'likes_count': post.likes.count()})
        return Response({'liked': True, 'likes_count': post.likes.count()})
    except Post.DoesNotExist:
        return Response({'error': 'Post introuvable'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def post_comments(request, post_id):
    try:
        post = Post.objects.get(id=post_id)
        if request.method == 'GET':
            comments = Comment.objects.filter(post=post)
            serializer = CommentSerializer(comments, many=True)
            return Response(serializer.data)
        content = request.data.get('content', '').strip()
        if not content:
            return Response({'error': 'Le contenu du commentaire est requis'},
                            status=status.HTTP_400_BAD_REQUEST)
        comment = Comment.objects.create(post=post, author=request.user, content=content)
        serializer = CommentSerializer(comment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Post.DoesNotExist:
        return Response({'error': 'Post introuvable'}, status=status.HTTP_404_NOT_FOUND)


# --- Recherche ------------------------------------------------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_users(request):
    query = request.GET.get('q', '').strip()
    if len(query) < 1:
        return Response([])
    users = User.objects.filter(
        Q(username__icontains=query) |
        Q(first_name__icontains=query) |
        Q(last_name__icontains=query)
    ).exclude(id=request.user.id)[:20]
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)
