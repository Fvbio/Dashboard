/**
 * Service d'authentification
 */

import { getUsers, saveUsers, setCurrentUser, clearCurrentUser, getCurrentUser as getStoredCurrentUser } from './storage.js';

const USE_SUPABASE = true;

async function getSupabaseClient() {
    if (!USE_SUPABASE) {
        return null;
    }
    
    try {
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
    if (!email || !password) {
        return { success: false, message: 'Email et mot de passe requis' };
    }

    try {
        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    const { data: authData, error: authError } = await supabaseClient.auth.signUp({
                        email: email.toLowerCase(),
                        password: password
                    });

                    if (authError) {
                        return { success: false, message: authError.message };
                    }

                    if (!authData.user) {
                        return { success: false, message: 'Erreur lors de l\'inscription' };
                    }

                    await supabaseClient.auth.signInWithPassword({
                        email: email.toLowerCase(),
                        password: password
                    });

                    await new Promise(resolve => setTimeout(resolve, 500));

                    let profileData = null;
                    const { data: initialProfile, error: profileError } = await supabaseClient
                        .from('profiles')
                        .select('*')
                        .eq('id', authData.user.id)
                        .single();

                    if (profileError) {
                        await new Promise(resolve => setTimeout(resolve, 500));
                        const { data: retryProfile } = await supabaseClient
                            .from('profiles')
                            .select('*')
                            .eq('id', authData.user.id)
                            .single();
                        
                        if (retryProfile) {
                            profileData = retryProfile;
                        }
                    } else {
                        profileData = initialProfile;
                    }

                    if (profileData && (profile.weight || profile.height || profile.age)) {
                        await supabaseClient
                            .from('profiles')
                            .update({
                                weight: profile.weight || null,
                                height: profile.height || null,
                                age: profile.age || null
                            })
                            .eq('id', authData.user.id);
                    }

                    const { data: finalProfile } = await supabaseClient
                        .from('profiles')
                        .select('*')
                        .eq('id', authData.user.id)
                        .single();

                    const userToReturn = {
                        id: authData.user.id,
                        email: authData.user.email,
                        ...(finalProfile || {})
                    };

                    setCurrentUser(userToReturn);
                    return { success: true, user: userToReturn };
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }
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
        const users = getUsers();
        const emailLower = email.toLowerCase();
        const user = users.find(u => u.email === emailLower && u.password === password);

        if (!user) {
            return { success: false, message: 'Email ou mot de passe incorrect' };
        }

        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    await supabaseClient.auth.signInWithPassword({
                        email: email.toLowerCase(),
                        password: password
                    });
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
                    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
                    
                    if (sessionError || !session) {
                        return getStoredCurrentUser();
                    }

                    const { data: { user }, error } = await supabaseClient.auth.getUser();
                    
                    if (error) {
                        console.warn('Erreur Supabase getCurrentUser:', error);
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
                            console.warn('Erreur récupération profil:', profileError);
                            return {
                                id: user.id,
                                email: user.email
                            };
                        }
                    }
                } catch (error) {
                    console.warn('Erreur Supabase getCurrentUser:', error);
                    return getStoredCurrentUser();
                }
            }
        }
    
    return getStoredCurrentUser();

}