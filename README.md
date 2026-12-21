# Home service booking

A booking site for home appliance repair visits in Chennai, with an admin page for the business.
Built with ASP.NET Core 10, EF Core, SQLite and React.

The business name, phone number, services and prices are samples.

## Run it

You need the .NET 10 SDK and Node.js 20 or later.

```
cd client
npm install
npm run build
cd ../server
dotnet run
```

Open http://localhost:5080. The database is created with sample services on first start.

The admin page is at http://localhost:5080/admin. Each start prints a temporary admin password in the console.
To set your own for development:

```
cd server
dotnet user-secrets init
dotnet user-secrets set "Admin:Password" "your-password"
```

To work on the React code with live reload, keep `dotnet run` going and run `npm run dev` in `client`,
then open http://localhost:5173.

## Run the tests

```
dotnet test
```

The tests start the real API against a temporary database.

## What it does

- Customers choose an appliance, see prices, pick a date and a two-hour slot, and get a booking reference.
- Customers check or cancel a booking with the reference and their mobile number.
- Visitors can ask for a call back, and technicians can apply to work with the business.
- Admins search and filter bookings, assign a technician, change the status and handle enquiries.

## Design choices

- **No overbooking.** Each slot takes 3 visits. The count and the insert run in one serializable transaction.
- **India time.** "Today" and past slots are worked out in Asia/Kolkata, wherever the server runs.
- **Price snapshot.** A booking keeps the price shown when it was made.
- **Privacy.** A reference alone shows nothing; the mobile number must match too.
- **Security.** Admin uses an HttpOnly, SameSite=Strict cookie. Public forms and login are rate limited per IP address.
  There is no password in the source code, and production refuses to start without one.

## Where to change things

| What | File |
|---|---|
| Business name, phone, hours | `client/src/config.js` |
| Services and prices | `server/Data/SeedData.cs` (used only when the database is empty) |
| Slots, visits per slot, days ahead | `server/Services/BookingService.cs` |
| Colours and fonts | `client/src/styles.css` |

## Before real use

- Set `Admin__Password` and use HTTPS.
- Behind a reverse proxy, configure forwarded headers, or every visitor shares one rate limit.
- Add SMS or email confirmations, a privacy policy and terms.
- For more than one server, move from SQLite to SQL Server (`UseSqlServer`, then recreate the migration).
