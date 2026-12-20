**EnnoaAI – Super Admin Portal Workflow**

Knowledge-transfer guide for users · every screen, step and message

# About this guide

This guide explains the EnnoaAI Super Admin Portal as a user experiences it: what is on each screen, what to do, what happens next and which messages can appear. The Super Admin portal is for the EnnoaAI team. It oversees all practices, billing, subscription plans, coupons and corporate-plan requests.

## The big picture

The top bar has **Dashboard**, **Practice Management** and **Billing Management**, the user avatar and a gear icon for Settings. Logout is in the Settings menu ("Logout ?" / "Are you sure you want to logout ?" – **Logout**). This portal has no Sign Up: Super Admin accounts are created by EnnoaAI.

# Part 1 – Signing in

## 1. Sign In

The first screen. Only accounts with the Super Admin role can use this portal.

**What you see**

- "Enter your login credentials to continue."
- **Email** and **Password** (both required, eye icon to show the password).
- **Remember me** checkbox and **Forgot Password?**.
- **Sign In** button – greyed out until the form is valid. There is no terms checkbox on this portal.

**What you do**

> 1\. Enter email and password and click **Sign In**.

**What happens next**

- Super Admin: goes to the **Dashboard**.
- First-time login: goes to **Set Password** first.

**Messages you may see**

- "Email is required", "Please enter a valid email address", "Password is required".
- "Access denied. Super Admin privileges are required to access this application." (other roles).
- Wrong credentials: the server's message appears in red (exact text **Not verified**).

**Security: Remember me** keeps the email and the password in the browser as plain text. Use it only on a personal device.

## 2. Forgot Password

Super Admins do not type an email. The reset link goes to the registered Super Admin email address(es).

**What you see**

- Click **Forgot Password?** on Sign In (it shows "Sending…"). The page then reads **Reset link has been sent** with the server's message and the email address(es) the link went to.
- A **Resend Link** button that waits 30 seconds ("Resend in \<n\>s"). A back arrow returns to Sign In.
- Opened directly, the page shows **Forgot Password?** – "Request a reset link and we'll send it to your registered email." with **Send reset link**.

**What you do**

> 1\. Click **Forgot Password?** (or **Send reset link**), then check the inbox.

**What happens next**

- Open the emailed link to reach Reset Password.

**Messages you may see**

- "Failed to send reset link." or the server's message if sending fails.
- Default confirmation: "Reset password link has been sent to your email address."

## 3. Reset Password

Choose a new password from the emailed link.

**What you see**

- **Reset Password** – "Please provide your new password below".
- **New Password** and **Confirm New Password** (eye icons), **Reset Password** button – active when valid.

**What you do**

> 1\. Enter and confirm a new password, click **Reset Password**.

**What happens next**

- Popup **Password Reset Successful** – "Your password has been updated successfully." then Sign In after about 1 second.

**Messages you may see**

- "Password is required", "Password must be at least 8 characters long", "Password must contain at least one lowercase letter / uppercase letter / digit / special character".
- "Passwords must match", "Confirm Password is required".
- Link missing or expired: "Reset link is invalid or expired. Please request a new password reset."

## 4. Set Password (first login)

New Super Admins must choose their own password before anything else.

**What you see**

- **Set Password** – "Set up your password to continue." with **New Password** and **Confirm New Password**.

**What you do**

> 1\. Enter a password meeting the rules and confirm it.

**What happens next**

- Popup **Password Set Successful** – "Your password has been set successfully." then the Dashboard after about 1.5 seconds.
- If the server rejects it you see the server's message and are signed out to Sign In.

**Messages you may see**

- Rules: no spaces; 8 to 64 characters; lowercase, uppercase, digit and special character. Messages: "Password must not contain spaces", "Password must be at least 8 characters long", "Password must be at most 64 characters long", "Password must contain at least one ...", "Password is required", "Passwords must match", "Confirm Password is required".

# Part 2 – Dashboard

## 5. Dashboard

A platform-wide summary. Every block loads its own data and has its own filters.

**What you see**

- **Overview Analysis**: filter by **All Time**, **Monthly** or **Yearly** (plus month or year). Cards: **Total Practices**, **Total Patients**, **Total Revenue** and **Total Analysis Reports Generated**. Values show "—" while loading; "Failed to load overview" if it cannot load. The month filter starts on January.
- **Total Dental / Surgical Assistant (n)**: one card per staff designation with trend; "No designation data available." when empty.
- **Current Subscription Plans Overview**: **Account Nearing Expiration**, **Cancelled Accounts**, **No. of Corporate Plan**, **No. of Core Plan**, **No. of Professional Plan**, **No. of Enterprise Plan**. "Failed to load subscription overview" on error.
- Charts: **Revenue**, **Total Analysis Reports Generated** and **Patients** (series **Normal Patient** and **Elevated Advisory Patient**), each with a practice selector (**All Practices**), Type and Month/Year.

**What you do**

> 1\. Change the filters to see another period or practice.

# Part 3 – Practice Management

## 6. Practice list

Find and review every practice.

**What you see**

- Tabs with counts: **Active Practices**, **Deactivated Accounts**, **Blocked Practices**.
- Search **Search by Practice Name**. Characters other than letters, digits and & \# . - are removed as you type (max 100) with the message "Only letters (A–Z, a–z), numbers (0–9), and special characters (&, \#, ., -) are allowed. Maximum 100 characters." A search of only numbers shows "Search cannot contain only numbers" and is not applied.
- Active tab filter: **All Subscription Type / Monthly Subscription / Yearly Subscription**. Deactivated tab filter: **Cancelled / Expired / Inactive Subscriptions**.
- Columns: **Practice Name**, **Email Address**, **Practice Contact**, **Practice Admin Name**, **Subscription Type**, **Valid Date**; plus **Cancelled On** (Deactivated) or **Blocked On** and an **Unblock** button (Blocked). Empty: "No practices found".

**What you do**

> 1\. Pick a tab, search or filter, then click a row to open the practice.
>
> 2\. On the Blocked tab click **Unblock**: "Unblock \<practice\>?" – "Are you sure you want to unblock this practice?" – **Unblock**.

**What happens next**

- Unblock shows the server's confirmation as a toast and refreshes the list. Going back from a practice returns to the same tab and filter.

**Messages you may see**

- "Practice ID is missing".

## 7. Practice Details

Open from any row. The back arrow returns to the list.

**What you see**

- Tabs **Practice Details** and **Location Details** (blocked practices show a single details panel instead).
- **Practice Details**: Full Name, Email Address, Primary Contact Number, Website (link), Onboarding Date, Subscription Type, Valid Date, Subscription Status. **Practice Overview**: **Total Practice Admin**, **Total Professional**, **Total Patient**. **Practice Admin Details**: Full Name, Email Address, Designation.
- **Location Details**: a card per location with address, **Location Contact Number** and **No. of Professional**; "Loading locations..." and "No locations found".
- A **Block** button – shown only when the practice is not blocked and its subscription is not cancelled or expired.
- Blocked practices: **Blocked Accounts Details** with Practice Name, Email, Contact, Admin Name, Subscription Type, Valid Date, **Blocked On**, **Reason for block** and **Unblock**.

**What you do**

> 1\. Click **Block**, optionally type a **Reason for block** (placeholder "Enter reason for block..."), click **Block** again, or **Cancel**.

**What happens next**

- The server's confirmation appears as a toast and you return to the practice list. The warning in the popup reads "Are you sure you want to block this practice? This action cannot be undone." even though a blocked practice can be unblocked.

**Messages you may see**

- "Practice ID is missing".

# Part 4 – Billing Management

## 8. Billing Management

Paid invoices across all practices.

**What you see**

- **Total Revenue: \$x.xx** box and a **Search by Practice Name** selector that filters to one practice.
- Table: **Invoice No**, **Practice Name**, **Admin Name**, **Subscription Type**, **Purchased Date**, **Valid Date**, **Amount** (shown as \$\<n\>.00). More rows load as you scroll. Empty: "No invoices found".

**What you do**

> 1\. Choose a practice to filter, or click an invoice row for its details.

**What happens next**

- Billing Details opens. Opening the Billing Details address without selecting a row sends you back to the list.

**Messages you may see**

- Errors show the server's message as a toast.

## 9. Billing Details

One invoice.

**What you see**

- Back arrow and the invoice number as the title. Card **Billing Details**: **Practice Name**, **Invoice Number**, **Admin Name**, **Billing by**, **Subscription Type**, **Amount**, **Purchased Date**, **Valid Date**.

# Part 5 – Settings

The left menu has **Change Password**, **Subscription Management**, **Share Platform Link** and **Logout**.

## 10. Change Password

"Update your password to keep your account secure."

**What you see**

- **Old Password**, **New Password**, **Confirm New Password** (placeholders "Enter old password", "Enter new password", "Confirm new password") and **Change Password**.

**What you do**

> 1\. Fill the three fields and click **Change Password**.

**What happens next**

- A success toast with the server's message and the form clears.

**Messages you may see**

- "Old password is required".
- "Password must be 8–64 characters and include uppercase, lowercase, number, special character, and no spaces."
- "Password must match", "Confirm password is required".

## 11. Share Platform Link

"Invite others to explore and join the platform easily."

**What you see**

- A card: "Copy this platform link to share with your contacts." / "Anyone with a link can access" and **Copy Link**.

**What you do**

> 1\. Click **Copy Link**.

**What happens next**

- Toast "Link Copied!" and the Practice Admin portal address is on the clipboard.

## 12. Subscription Management

"Manage and oversee all subscription plans and Coupons." Three tabs: **Plans**, **Corporate Plan Requests (n)** and **Coupons (n)**. The chosen tab is kept in the address, so it survives a refresh.

### Plans tab

- A card per plan: title, location range ("\<min\>-\<max\> Locations"), price per period and **Edit Plan**. "Loading plans..." / "No plans found". A banner appears when a corporate request is under review.
- **Edit Plan** popup – "Update subscription details easily.": shows the **Current Price**; enter **New Plan Price** (required, \$ prefix). **Save Changes** is active only when valid and changed.
- Rules: more than 0 and at most 9,999, up to 2 decimals, no leading zeros. Messages: "New plan price is required", "Enter a valid plan price between 0 and 9,999."
- Success toast "Plan updated successfully". If plan data is missing: "Plan data is missing".
- The footer reminds you: "If you are updating the subscription plan price, please ensure that the revised price is also updated in the Stripe Customer Portal..."

### Corporate Plan Requests tab

- Search **Search by Admin name**, status filter **All Payment Status / Pending / Expired / Successful / Failed / Quoted**, and **Create New Payment Link**.
- Table: **Admin Name**, **Requested Locations**, **Requested on**, **Plan Price (In \$)**, **Payment Status**, **Action** (**Resend Link**). Empty: "No corporate plan requests found".
- **Resend Link** appears only for requests that are eligible (in the sample, an expired request) and asks "Resend Payment Link?" – "A new payment link will be sent to \<email\>" – **Resend Link** / **Cancel**; toast "Payment link resent successfully."

### Create New Payment Link

Breadcrumb **Corporate Plan Requests** \> **Create New Payment Link** – "Enter the details to generate and send Payment Link."

| **Field** | **Required** | **Rule and messages** |
|---|---|---|
| Search User / Email Address | Yes | Search "by User name or Email Address" and pick a user with a pending corporate request; "No pending users found" if none. |
| Number of Locations | Yes | Starts at the user's requested number (at least 20). Minimum 20: "Minimum 20 locations required"; it resets to 20 when you leave the box below 20. |
| Plan Price (\$) | Yes | Greater than 0 and at most 9,999, up to 2 decimals. "Plan price is required", "Enter a valid plan price between 0 and 9,999." |

> 1\. Pick the user.
>
> 2\. Check or change the number of locations.
>
> 3\. Enter the plan price.
>
> 4\. Click **Create & Send Payment Link** (greyed out until all three are valid).

- Success popup **Payment Link Sent successfully** – "The payment link has been generated and sent to the Practice email address." then you return to the previous page after 2 seconds.
- Errors: "Required user information is missing. Please try again.", "Failed to retrieve plan configuration. Please try again." or the server's message.
- The plan is always created as **Corporate Plan**, billed monthly, with promotion codes not allowed.

### Coupons tab

- No coupons yet: "You haven't added any coupons yet. Create one to offer discounts!" with **Create New Coupon**.
- Otherwise a status filter (**Active / Deactivated**), **Create New Coupon** and a table: **Name**, **Discount**, **Type**, **Code**, **Valid User**, **Usage**, **Valid Date**, **Status**, **Actions** (**Share**, **Deactivate**; none for deactivated coupons).

**Create New Coupon** popup:

| **Field** | **Required** | **Rule and messages** |
|---|---|---|
| Coupon Name | Yes | "Coupon name is required" |
| Coupon Code | Yes | Up to 20 characters, capital letters and digits only. "Coupon code is required", "Coupon code cannot exceed 20 characters.", "Coupon code must contain only uppercase letters and numbers" |
| Coupon Type | Yes | **Free** (default) or **Paid**. Dialog subtitle: "Coupons can be used to discount invoices or subscriptions." |
| Discount Type | Paid only | **Percentage Discount** (default) or **Fixed Amount Discount**. "Discount type is required" |
| Discount Percentage / Discount Amount | Paid only | Percent 1–100, fixed at least 1. "Discount percentage is required", "Must be at least 1", "Cannot exceed 100", "Discount amount is required", "Must be a number" |
| Duration | Yes | Once, Repeating in Month, Repeating in Year, Forever. "Duration is required" |
| Quantity | Unless Once / Forever | 1 to 12. "Quantity is required" |
| Valid Number of Users | Yes | Whole number, at least 1. "Number of users is required", "At least 1 user is required", "Must be a whole number" |
| Valid Date | Yes | Today or later. "Valid date is required", "Valid date cannot be in the past. Please select today or a future date." |

- **Create Coupon** (shows "Creating...") – success toast "Coupon created successfully".
- **Share**: popup **Share Coupon** – "Share this coupon with others to offer exclusive discounts." It shows the **Coupon Name** and **Coupon Code**, then an email box ("Add multiple email addresses by pressing Enter after each entry."); remove an email with x; the **Send** button is active once at least one email is added. Toasts: "Please add at least one email address", "Invalid coupon data", "Coupon shared successfully".
- **Deactivate**: "Deactivate Coupon?" – "Are you sure you want to deactivate this coupon? This action cannot be undone." – **Deactivate** ("Deactivating..."); toast "Coupon deactivated successfully".

# Part 6 – Access rules and sessions

- Not signed in: only Sign In, Forgot Password and Reset Password; every other address goes to Sign In.
- First login: locked to Set Password until a password is chosen.
- Signed in: any other address you type goes to the Dashboard.
- Only the Sign In screen checks the Super Admin role. After sign-in the portal does not check roles again (the role is fixed in the app).
