/**
 * Service d'authentification avec Supabase (fallback localStorage)
 */

import { getUsers, saveUsers, setCurrentUser, clearCurrentUser, getCurrentUser as getStoredCurrentUser } from './storage.js';

// Flag pour activer/désactiver Supabase (utile pour les tests)
// Temporairement désactivé car le chargement bloque - on utilisera localStorage
const USE_SUPABASE = true;

// Fonction helper pour obtenir le client Supabase (chargement dynamique)
async function getSupabaseClient() {
    if (!USE_SUPABASE) {
        return null;
    }
    
    try {
        // Charger Supabase dynamiquement seulement si nécessaire
        const { getSupabase, supabase } = await import('../utils/supabase.js');
        if (supabase) {
            return supabase;
        }
        return await getSupabase();
    } catch (error) {
        console.warn('Impossible de charger Supabase:', error);
        return null;
    }
}

export async function signup(email, password, profile = {}) {
    console.log('🚀 signup appelé avec:', { email, password: '***', profile });
    
    if (!email || !password) {
        return { success: false, message: 'Email et mot de passe requis' };
    }

    try {
        console.log('🔵 USE_SUPABASE:', USE_SUPABASE);
        
        if (USE_SUPABASE) {
            // Essayer Supabase
            console.log('🔵 Tentative de chargement du client Supabase...');
            const supabaseClient = await getSupabaseClient();
            console.log('🔵 Client Supabase obtenu:', supabaseClient ? 'OUI' : 'NON');
            
            if (supabaseClient) {
                try {
                    console.log('🔵 Début de l\'inscription Supabase...');
                    // 1. Créer l'utilisateur
                    const { data: authData, error: authError } = await supabaseClient.auth.signUp({
                        email: email.toLowerCase(),
                        password: password
                    });

                    console.log('🔵 Résultat signUp:', { user: authData?.user?.id, error: authError?.message });

                    if (authError) {
                        console.error('❌ Erreur signUp:', authError);
                        return { success: false, message: authError.message };
                    }

                    if (!authData.user) {
                        console.error('❌ Pas d\'utilisateur créé');
                        return { success: false, message: 'Erreur lors de l\'inscription' };
                    }

                    // 2. Connecter l'utilisateur immédiatement pour établir la session
                    console.log('🔵 Connexion de l\'utilisateur...');
                    const { data: signInData, error: signInError } = await supabaseClient.auth.signInWithPassword({
                        email: email.toLowerCase(),
                        password: password
                    });

                    if (signInError) {
                        console.warn('⚠️ Erreur lors de la connexion après inscription:', signInError);
                    } else {
                        console.log('✅ Utilisateur connecté avec succès');
                    }

                    // Attendre un peu que la session soit bien établie
                    await new Promise(resolve => setTimeout(resolve, 200));

                    // 3. Maintenant l'utilisateur est authentifié, on peut créer le profil
                    console.log('🔵 Création du profil pour user:', authData.user.id);
                    const { data: insertResult, error: profileError } = await supabaseClient
                        .from('profiles')
                        .insert({
                            id: authData.user.id,
                            email: email.toLowerCase(),
                            weight: profile.weight || null,
                            height: profile.height || null,
                            age: profile.age || null
                        })
                        .select();

                    if (profileError) {
                        console.error('❌ ERREUR création profil:', profileError.message);
                        console.error('Code erreur:', profileError.code);
                        console.error('Détails:', profileError.details);
                    } else {
                        console.log('✅ Profil créé:', insertResult);
                    }

                    // 4. Récupérer le profil complet
                    const { data: profileData } = await supabaseClient
                        .from('profiles')
                        .select('*')
                        .eq('id', authData.user.id)
                        .single();

                    const userToReturn = {
                        id: authData.user.id,
                        email: authData.user.email,
                        ...(profileData || {})
                    };

                    setCurrentUser(userToReturn);
                    return { success: true, user: userToReturn };
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                    // Fallback sur localStorage
                }
            }
        }

        // Fallback localStorage
        const users = getUsers();
        const emailLower = email.toLowerCase();

        if (users.find(u => u.email === emailLower)) {
            return { success: false, message: 'Cet email est déjà utilisé' };
        }

        const newUser = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            email: emailLower,
            password: password,
            weight: profile.weight || null,
            height: profile.height || null,
            age: profile.age || null,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);
        setCurrentUser(newUser);

        return { success: true, user: newUser };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de l\'inscription' };
    }
}

export async function login(email, password) {
    if (!email || !password) {
        return { success: false, message: 'Email et mot de passe requis' };
    }

    try {
        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    const { data, error } = await supabaseClient.auth.signInWithPassword({
                    email: email.toLowerCase(),
                    password: password
                });

                if (error) {
                    return { success: false, message: 'Email ou mot de passe incorrect' };
                }

                if (!data.user) {
                    return { success: false, message: 'Erreur lors de la connexion' };
                }

                // Récupérer le profil
                const { data: profile } = await supabaseClient
                    .from('profiles')
                    .select('*')
                    .eq('id', data.user.id)
                    .single();

                const userToReturn = {
                    id: data.user.id,
                    email: data.user.email,
                    ...(profile || {})
                };

                setCurrentUser(userToReturn);
                return { success: true, user: userToReturn };
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
        const users = getUsers();
        const emailLower = email.toLowerCase();
        const user = users.find(u => u.email === emailLower && u.password === password);

        if (!user) {
            return { success: false, message: 'Email ou mot de passe incorrect' };
        }

        // Essayer de se connecter à Supabase aussi si l'utilisateur existe
        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    const { data: signInData, error: signInError } = await supabaseClient.auth.signInWithPassword({
                        email: email.toLowerCase(),
                        password: password
                    });

                    if (signInError) {
                        // Si l'utilisateur n'existe pas dans Supabase, ce n'est pas grave
                        // Il peut être en localStorage uniquement
                        console.warn('Connexion Supabase échouée (utilisateur peut être en localStorage uniquement):', signInError.message);
                    } else {
                        console.log('✅ Session Supabase établie');
                    }
                } catch (error) {
                    console.warn('Erreur lors de la connexion Supabase:', error);
                }
            }
        }

        const { password: _, ...userWithoutPassword } = user;
        setCurrentUser(userWithoutPassword);

        return { success: true, user: userWithoutPassword };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de la connexion' };
    }
}

export async function logout() {
    if (USE_SUPABASE) {
        const supabaseClient = await getSupabaseClient();
        if (supabaseClient) {
            try {
                await supabaseClient.auth.signOut();
            } catch (error) {
                console.warn('Erreur Supabase logout:', error);
            }
        }
    }
    clearCurrentUser();
}

export async function getCurrentUser() {
    if (USE_SUPABASE) {
        const supabaseClient = await getSupabaseClient();
        if (supabaseClient) {
            try {
                // Vérifier d'abord s'il y a une session
                const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
                
                if (sessionError || !session) {
                    // Pas de session, utiliser localStorage
                    return getStoredCurrentUser();
                }

                // Il y a une session, récupérer l'utilisateur
                const { data: { user }, error } = await supabaseClient.auth.getUser();
                
                if (error) {
                    console.warn('Erreur Supabase getCurrentUser:', error);
                    // Si erreur, fallback sur localStorage
                    return getStoredCurrentUser();
                }
                
                if (user) {
                    try {
                        const { data: profile, error: profileError } = await supabaseClient
                            .from('profiles')
                            .select('*')
                            .eq('id', user.id)
                            .single();

                        if (profileError) {
                            console.warn('Erreur récupération profil:', profileError);
                            // Retourner l'utilisateur sans profil si erreur
                            return {
                                id: user.id,
                                email: user.email
                            };
                        }

                        return {
                            id: user.id,
                            email: user.email,
                            ...(profile || {})
                        };
                    } catch (profileError) {
                        console.warn('Erreur récupération profil (catch):', profileError);
                        return {
                            id: user.id,
                            email: user.email
                        };
                    }
                }
            } catch (error) {
                console.warn('Erreur Supabase getCurrentUser (catch):', error);
                // Fallback sur localStorage en cas d'erreur
                return getStoredCurrentUser();
            }
        }
    }
    
    return getStoredCurrentUser();

}