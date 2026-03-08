-- Fix permissive INSERT policy on households - restrict to authenticated users only
DROP POLICY "Users can insert households" ON public.households;
CREATE POLICY "Authenticated users can insert households"
  ON public.households FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);