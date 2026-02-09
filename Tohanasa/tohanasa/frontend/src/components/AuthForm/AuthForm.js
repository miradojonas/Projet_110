// AuthForm.js - Composant d'authentification unifié
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import './AuthForm.css';
import API_BASE_URL from '../../config';

const AuthForm = ({ setToken, mode: initialMode = 'login' }) => {
    const [mode, setMode] = useState(initialMode);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [passwordStrength, setPasswordStrength] = useState(0);
    const navigate = useNavigate();

    // Synchroniser le mode avec la prop initiale
    useEffect(() => {
        setMode(initialMode);
        resetForm();
    }, [initialMode]);

    // Réinitialiser le formulaire lors du changement de mode
    const resetForm = () => {
        setUsername('');
        setEmail('');
        setPassword('');
        setMessage('');
        setFieldErrors({});
        setPasswordStrength(0);
        setShowPassword(false);
        setIsSuccess(false);
    };

    // Changer de mode (login/register)
    const switchMode = (newMode) => {
        if (newMode !== mode) {
            setMode(newMode);
            resetForm();
            // Naviguer vers la nouvelle route
            navigate(newMode === 'login' ? '/login' : '/register');
        }
    };

    // Validation en temps réel
    const validateField = (field, value) => {
        const errors = { ...fieldErrors };
        
        switch (field) {
            case 'username':
                if (!value || value.trim().length === 0) {
                    errors.username = 'Le nom d\'utilisateur est requis';
                } else {
                    delete errors.username;
                }
                break;
            case 'email':
                // Email est optionnel - valider seulement si rempli
                if (value && value.trim().length > 0) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(value)) {
                        errors.email = 'Veuillez entrer une adresse email valide';
                    } else {
                        delete errors.email;
                    }
                } else {
                    delete errors.email;
                }
                break;
            case 'password':
                if (!value || value.length === 0) {
                    errors.password = 'Le mot de passe est requis';
                } else {
                    delete errors.password;
                }
                break;
            default:
                break;
        }
        
        setFieldErrors(errors);
    };

    // Calcul de la force du mot de passe
    const calculatePasswordStrength = (password) => {
        let strength = 0;
        
        if (mode === 'register') {
            // Longueur
            if (password.length >= 8) strength += 1;
            if (password.length >= 12) strength += 1;
            
            // Complexité
            if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength += 1;
            if (password.match(/\d/)) strength += 1;
            if (password.match(/[^a-zA-Z\d]/)) strength += 1;
            
            return Math.min(strength, 4);
        } else {
            // Pour le login, calcul simplifié
            if (password.length >= 6) strength += 1;
            if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength += 1;
            if (password.match(/\d/)) strength += 1;
            return Math.min(strength, 3);
        }
    };

    // Gestion des changements de champs avec validation
    const handleUsernameChange = (e) => {
        const value = e.target.value;
        setUsername(value);
        validateField('username', value);
        
        if (message) {
            setMessage('');
        }
    };

    const handleEmailChange = (e) => {
        const value = e.target.value;
        setEmail(value);
        validateField('email', value);
        
        if (message) {
            setMessage('');
        }
    };

    const handlePasswordChange = (e) => {
        const value = e.target.value;
        setPassword(value);
        validateField('password', value);
        setPasswordStrength(calculatePasswordStrength(value));
        
        if (message) {
            setMessage('');
        }
    };

    // Gestion de la soumission du formulaire
    const handleSubmit = async (event) => {
        event.preventDefault();
        
        // Vérification basique avant envoi
        if (!username || username.trim().length === 0) {
            setMessage('Le nom d\'utilisateur est requis.');
            return;
        }
        if (!password || password.length === 0) {
            setMessage('Le mot de passe est requis.');
            return;
        }
        
        setIsLoading(true);
        setMessage('');
        setFieldErrors({});
        
        try {
            let response;
            
            if (mode === 'register') {
                response = await axios.post(`${API_BASE_URL}/api/auth/register/`, {
                    username: username.trim(),
                    email: email.trim(),
                    password,
                });
                setIsLoading(false);
                setIsSuccess(true);
                setMessage('Inscription réussie ! Redirection vers la connexion...');
                setTimeout(() => {
                    setIsSuccess(false);
                    switchMode('login');
                }, 2000);
            } else {
                response = await axios.post(`${API_BASE_URL}/api/auth/token/`, {
                    username: username.trim(),
                    password,
                });
                setIsLoading(false);
                setToken(response.data.access);
                localStorage.setItem('refreshToken', response.data.refresh);
                setIsSuccess(true);
                setMessage('Connexion réussie ! Redirection en cours...');
                setTimeout(() => {
                    navigate('/');
                }, 1000);
            }
            
        } catch (error) {
            setIsLoading(false);
            console.error('Auth error:', error.response?.data || error.message);
            
            if (error.response) {
                const data = error.response.data;
                
                if (mode === 'register') {
                    if (data?.error) {
                        setMessage(data.error);
                    } else if (data?.username) {
                        setMessage(Array.isArray(data.username) ? data.username[0] : data.username);
                    } else if (data?.password) {
                        setMessage(Array.isArray(data.password) ? data.password[0] : data.password);
                    } else if (data?.detail) {
                        setMessage(data.detail);
                    } else {
                        setMessage('Erreur lors de l\'inscription. Vérifiez vos informations.');
                    }
                } else {
                    if (error.response.status === 401) {
                        setMessage('Nom d\'utilisateur ou mot de passe incorrect.');
                    } else if (data?.detail) {
                        setMessage(data.detail);
                    } else {
                        setMessage('Erreur de connexion. Vérifiez vos identifiants.');
                    }
                }
            } else if (error.request) {
                setMessage('Le serveur ne répond pas. Vérifiez que le backend est démarré.');
            } else {
                setMessage('Une erreur est survenue. Veuillez réessayer.');
            }
        }
    };

    // Basculer la visibilité du mot de passe
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    // Obtenir la classe de force du mot de passe
    const getPasswordStrengthClass = () => {
        if (mode === 'register') {
            switch (passwordStrength) {
                case 1: return 'strength-weak';
                case 2: return 'strength-medium';
                case 3: return 'strength-good';
                case 4: return 'strength-strong';
                default: return '';
            }
        } else {
            switch (passwordStrength) {
                case 1: return 'strength-weak';
                case 2: return 'strength-medium';
                case 3: return 'strength-strong';
                default: return '';
            }
        }
    };

    // Obtenir le texte de force du mot de passe
    const getPasswordStrengthText = () => {
        if (mode === 'register') {
            switch (passwordStrength) {
                case 1: return 'Faible';
                case 2: return 'Moyen';
                case 3: return 'Bon';
                case 4: return 'Fort';
                default: return '';
            }
        } else {
            switch (passwordStrength) {
                case 1: return 'Faible';
                case 2: return 'Moyen';
                case 3: return 'Bon';
                default: return '';
            }
        }
    };

    return (
        <div className={`auth-page ${mode}-mode`}>
            <div className="auth-container">
                <div className="auth-header">
                    <h2>{mode === 'login' ? 'Connexion' : 'Inscription'}</h2>
                    <p className="auth-subtitle">
                        {mode === 'login' 
                            ? 'Accédez à votre espace personnel' 
                            : 'Créez votre compte personnel'
                        }
                    </p>
                </div>

                <div className="mode-toggle">
                    <button 
                        type="button"
                        className={`mode-button ${mode === 'login' ? 'active' : ''}`}
                        onClick={() => switchMode('login')}
                    >
                        Connexion
                    </button>
                    <button 
                        type="button"
                        className={`mode-button ${mode === 'register' ? 'active' : ''}`}
                        onClick={() => switchMode('register')}
                    >
                        Inscription
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label className="form-label">Nom d'utilisateur</label>
                        <div className="input-wrapper">
                            <input 
                                type="text" 
                                value={username} 
                                onChange={handleUsernameChange}
                                placeholder={mode === 'login' 
                                    ? "Entrez votre nom d'utilisateur" 
                                    : "Choisissez un nom d'utilisateur"
                                }
                                required 
                                className={`auth-input ${fieldErrors.username ? 'error' : ''}`}
                                disabled={isLoading}
                            />
                            <span className="input-icon user-icon"></span>
                        </div>
                        {fieldErrors.username && (
                            <p className="field-error">{fieldErrors.username}</p>
                        )}
                    </div>

                    {mode === 'register' && (
                        <div className="form-group">
                            <label className="form-label">Adresse email</label>
                            <div className="input-wrapper">
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={handleEmailChange}
                                    placeholder="Entrez votre adresse email (optionnel)" 
                                    className={`auth-input ${fieldErrors.email ? 'error' : ''}`}
                                    disabled={isLoading}
                                />
                                <span className="input-icon email-icon"></span>
                            </div>
                            {fieldErrors.email && (
                                <p className="field-error">{fieldErrors.email}</p>
                            )}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Mot de passe</label>
                        <div className="input-wrapper">
                            <input 
                                type={showPassword ? "text" : "password"}
                                value={password} 
                                onChange={handlePasswordChange}
                                placeholder={mode === 'login' 
                                    ? "Entrez votre mot de passe" 
                                    : "Créez un mot de passe sécurisé"
                                }
                                required 
                                className={`auth-input ${fieldErrors.password ? 'error' : ''}`}
                                disabled={isLoading}
                            />
                            <span className="input-icon lock-icon"></span>
                            <button 
                                type="button" 
                                className={`password-toggle ${showPassword ? 'hide' : 'show'}`}
                                onClick={togglePasswordVisibility}
                                disabled={isLoading}
                            >
                            </button>
                        </div>
                        
                        {/* Indicateur de force du mot de passe */}
                        {password && (
                            <div className={`strength-meter ${password ? 'visible' : ''}`}>
                                <div className={`strength-fill ${getPasswordStrengthClass()}`}></div>
                            </div>
                        )}
                        
                        {password && passwordStrength > 0 && (
                            <p style={{ 
                                fontSize: '0.85rem', 
                                color: mode === 'register' 
                                    ? (passwordStrength >= 3 ? '#3b82f6' : passwordStrength >= 2 ? '#f59e0b' : '#ef4444')
                                    : (passwordStrength >= 2 ? '#10b981' : passwordStrength >= 1 ? '#f59e0b' : '#ef4444'),
                                marginTop: '4px',
                                fontWeight: '500'
                            }}>
                                Force du mot de passe: {getPasswordStrengthText()}
                            </p>
                        )}
                        
                        {fieldErrors.password && (
                            <p className="field-error">{fieldErrors.password}</p>
                        )}
                    </div>

                    <button 
                        type="submit" 
                        className={`auth-button ${isLoading ? 'loading' : ''}`}
                        disabled={isLoading}
                    >
                        <div className="button-content">
                            {isLoading && <div className="loading-spinner"></div>}
                            
                            {isLoading 
                                ? (mode === 'login' ? 'Connexion en cours...' : 'Inscription en cours...')
                                : (mode === 'login' ? 'Se connecter' : 'S\'inscrire')
                            }
                        </div>
                    </button>
                </form>
                
                {message && (
                    <p className={isSuccess ? "success-message" : "error-message"}>
                        {message}
                    </p>
                )}

                <div className="auth-footer">
                    <p>
                        {mode === 'login' 
                            ? "Vous n'avez pas de compte ? " 
                            : "Déjà un compte ? "
                        }
                        <button 
                            type="button"
                            className="switch-link"
                            onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                        >
                            {mode === 'login' ? 'S\'inscrire' : 'Se connecter'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthForm;