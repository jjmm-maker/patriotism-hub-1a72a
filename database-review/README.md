# Supabase records

All three migrations have already been applied to patriotism-school-hub. These are change records for the existing database. No personal data, credentials or complete database backup are included. The earlier rollback script is intentionally excluded because the new policies depend on the private permission functions.

Explore Uganda uses a new table with row-level security and a private bucket named explore-uganda. The visibility test checks the original Hub roles and assumes all profiles are approved. The Explore edit test checks both roles and rolls back its temporary entry.
