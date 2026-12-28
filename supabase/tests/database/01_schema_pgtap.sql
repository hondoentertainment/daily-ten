-- pgTAP tests: run with `supabase test db` (requires local Supabase / Docker).
-- Validates core tables, RPC, and a representative RLS policy.

begin;
select plan(8);

select has_table('public', 'profiles', 'profiles table exists');
select has_table('public', 'puzzles', 'puzzles table exists');
select has_table('public', 'game_results', 'game_results table exists');
select has_table('public', 'rate_limit_events', 'rate_limit_events table exists');

select has_column('public', 'puzzles', 'puzzle_payload', 'puzzles.puzzle_payload column exists');
select has_column('public', 'game_results', 'score', 'game_results.score column exists');

select has_function('public', 'get_leaderboard', array['date']);

select ok(
  exists(
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'puzzles'
      and policyname = 'puzzles_select_published'
  ),
  'puzzles_select_published policy exists'
);

select * from finish();
rollback;
