# Campaign database

The admin at `/admin` runs on the Supabase project **DaddyRoss**. The tables, access rules and import functions are all in `migrations/`.

## Who can get in

Someone needs both of these:

1. A login: Supabase → Authentication → Users → Add user → Create new user, with **Auto Confirm User** ticked.
2. Their email, in lowercase, on the admin list. In the SQL Editor:

   ```sql
   insert into private.admins (email, name) values ('someone@example.com', 'First Name');
   ```

To remove someone, delete their row from `private.admins`. It takes effect on their next click. Emails stay in the database because this repo is public.

They can change their own password at `/admin/account`. There's no "forgot password" email yet, because sending those needs a verified campaign domain. Until then, reset it with this, then have them change it at `/admin/account`:

```sql
update auth.users
set encrypted_password = extensions.crypt('a-new-temporary-password', extensions.gen_salt('bf'))
where email = 'someone@example.com';
```

Keep **Allow new users to sign up** off (Authentication → Sign In / Providers). A stranger with a login still couldn't see anything, but nobody else needs one.

## What the website itself can do

It can add a Get Involved signup, and nothing else. It can't read signups, contacts or donations. The site only holds the publishable key; there's no secret key anywhere.

## Free plan

- A project with almost no activity for a week gets paused. Supabase emails the project's owner first, and it can be restored from the dashboard.
- There are no downloadable backups, so use Export in Contacts, Donations and Board now and then. Contacts and Donations files can be imported back; note history and tasks are there to read.

## Changing the database

Add a new file to `migrations/`, try it locally with `npx supabase start`, then regenerate the types:

```bash
npx supabase gen types typescript --local > lib/database.types.ts
```
