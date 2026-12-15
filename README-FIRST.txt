P&M SHOES — START HERE

This is a fresh starter project prepared for your P&M SHOES store.

IMPORTANT:
- It does not include passwords or private API keys.
- Do not send anyone your .env.local file or Supabase service-role/secret key.
- The owner login uses Supabase Auth. Create/keep the owner account:
  pmshoesorders@gmail.com
- This project records orders as Pending. EFT/card payments and PAXI shipping are NOT automatically processed.
- Stock is displayed by size, but this starter does not deduct stock at checkout. That needs a secure final order/payment workflow.

WHAT IS INCLUDED
- Responsive black-and-white storefront
- Product catalogue, brand filters and search
- Size selection and stock display
- Shopping bag and checkout form
- Supabase order saving
- Private owner sign-in
- Owner dashboard with orders and product/stock management
- Supabase setup SQL

SETUP (ONLY AFTER YOU HAVE A BACKUP OF YOUR CURRENT FOLDER)
1. Extract this ZIP.
2. Open the extracted pm-shoes-complete folder.
3. Create a file named .env.local in this folder (same level as package.json).
4. Put these two lines in it, replacing the example values with your Supabase Project URL and publishable/anon key:
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   Never use a service_role or secret key in this file.
5. In Supabase, open SQL Editor and run supabase-setup.sql.
   If your existing database already has these tables, back it up first and review the SQL rather than blindly replacing existing data.
6. In Supabase Authentication, keep/create the owner user pmshoesorders@gmail.com.
   Set the password privately in Supabase. Do not put it in this project.
7. Install Node.js LTS if it is not already installed.
8. In a terminal opened in this folder, run:
   npm.cmd install
   npm.cmd run dev
9. Open http://localhost:3000

For the first installation, get help if you are unsure which Supabase key to use.
Do not delete your existing project or database until the new copy has been tested.
