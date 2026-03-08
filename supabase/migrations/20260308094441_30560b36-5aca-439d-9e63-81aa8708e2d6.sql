-- Allow users to delete their own households (for invite cleanup)
CREATE POLICY "Users can delete their household"
  ON public.households FOR DELETE
  USING (id = public.get_user_household_id(auth.uid()));