import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Owner requires zero paid inference, including requests from older app versions.
Deno.serve(req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  return new Response(JSON.stringify({ error: "Paid AI is disabled for this translator. Use browser speech captions and the free English–Tamil phrasebook." }), {
    status: req.method === "POST" ? 403 : 405,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
