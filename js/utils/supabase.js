/**
 * Configuration Supabase
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pdlqwhgokcnmqkjnqewp.supabase.co';
const supabaseAnonKey = 'sb_publishable_qbZiuIjwUpdWwDPKgTp-hg_kfBgArB7';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);



