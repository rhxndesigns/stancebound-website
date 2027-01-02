import {build} from 'esbuild';
const result=await build({stdin:{contents:"export { createClient } from '@supabase/supabase-js';",resolveDir:process.cwd(),sourcefile:'supabase-browser-entry.mjs'},bundle:true,format:'esm',platform:'browser',target:['es2020'],minify:true,legalComments:'external',metafile:true,outfile:'dist/supabase-browser-2.121.0.mjs',logLevel:'info',treeShaking:true});
if(result.metafile.outputs['dist/supabase-browser-2.121.0.mjs'].imports.length)throw Error('External imports detected');
