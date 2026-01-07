/**
 * Configuration Supabase
 */

const supabaseUrl = 'https://pdlqwhgokcnmqkjnqewp.supabase.co';
const supabaseAnonKey = 'sb_publishable_qbZiuIjwUpdWwDPKgTp-hg_kfBgArB7';

let supabase = null;
let supabaseLoaded = false;

// Charger Supabase de manière asynchrone seulement quand demandé
const loadSupabase = async () => {
    if (supabaseLoaded && supabase) {
        return supabase;
    }
    
    if (supabaseLoaded && !supabase) {
        // Déjà tenté et échoué
        return null;
    }
    
    supabaseLoaded = true;
    
    try {
        console.log('Chargement de Supabase depuis unpkg.com...');
        const startTime = Date.now();
        // Essayer avec unpkg.com
        const { createClient } = await import('https://unpkg.com/@supabase/supabase-js@2.39.0/dist/esm/index.mjs');
        const importTime = Date.now() - startTime;
        console.log('Import réussi en', importTime, 'ms');
        
        supabase = createClient(supabaseUrl, supabaseAnonKey);
        console.log('Supabase client créé avec succès');
        return supabase;
    } catch (error) {
        console.error('Erreur avec unpkg.com, essai avec skypack...', error);
        
        // Fallback: essayer skypack.dev
        try {
            console.log('Essai avec skypack.dev...');
            const startTime = Date.now();
            const { createClient } = await import('https://cdn.skypack.dev/@supabase/supabase-js@2.39.0');
            const importTime = Date.now() - startTime;
            console.log('Import skypack réussi en', importTime, 'ms');
            
            supabase = createClient(supabaseUrl, supabaseAnonKey);
            console.log('Supabase client créé avec succès via skypack');
            return supabase;
        } catch (skypackError) {
            console.error('Erreur avec skypack.dev aussi:', skypackError);
            console.error('Détails:', skypackError.message, skypackError.stack);
            supabaseLoaded = false;
            return null;
        }
    }
};

// Export avec getter - charge Supabase seulement quand appelé
export const getSupabase = async () => {
    if (supabase) {
        return supabase;
    }
    return await loadSupabase();
};

// Export direct (peut être null si pas encore chargé)
export { supabase };