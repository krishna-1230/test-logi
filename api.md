 API Documentation

### Base URL
```
http://localhost:8080/api
```

---

## 🔐 Authentication Endpoints

### 1. User Signup
```http
POST /api/auth/signup
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "1234567890"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "phone": "1234567890",
    "role": "user",
    "created_at": "2025-12-29T00:00:00Z",
    "updated_at": "2025-12-29T00:00:00Z"
  }
}
```

### 2. User Login
```http
POST /api/auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### 3. Admin Login
```http
POST /api/auth/admin/login
Content-Type: application/json
```

**Hardcoded Credentials:**
- Email: `admin@logistics.com`
- Password: `Admin@123456`

**Request Body:**
```json
{
  "email": "admin@logistics.com",
  "password": "Admin@123456"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "00000000-0000-0000-0000-000000000001",
    "email": "admin@logistics.com",
    "name": "System Administrator",
    "role": "admin"
  }
}
```

### 4. Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "user",
  ...
}
```

---

## 📦 Shipment Endpoints (User)

### 5. Create Shipment
```http
POST /api/shipments
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "cargo_type": "Electronics",
  "cargo_description": "Laptop computers - 100 units",
  "cargo_weight": 500,
  "cargo_volume": 2.5,
  "cargo_value": 50000,
  "cargo_quantity": 100,
  "packaging_type": "Pallets",
  "origin_country": "China",
  "origin_city": "Shanghai",
  "origin_port": "CNSHA",
  "destination_country": "USA",
  "destination_city": "Los Angeles",
  "destination_port": "USLAX",
  "shipping_mode": "SEA",
  "service_type": "STANDARD",
  "incoterms": "FOB",
  "container_type": "20FT",
  "shipper_name": "Tech Supplier Inc",
  "shipper_email": "supplier@tech.com",
  "shipper_phone": "+86-123-456-7890",
  "consignee_name": "US Electronics Dist",
  "consignee_email": "dist@uselectronics.com",
  "consignee_phone": "+1-555-123-4567",
  "insurance_required": true,
  "insurance_value": 50000,
  "customs_clearance_required": true
}
```

**Response (201):**
```json
{
  "message": "Shipment created successfully",
  "shipment": {
    "id": "uuid",
    "shipment_number": "SHP-2025-00001",
    "status": "PENDING",
    "approval_status": "PENDING",
    "payment_status": "UNPAID",
    ...
  }
}
```

### 6. List User's Shipments
```http
GET /api/shipments?status=PENDING
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (PENDING, APPROVED, DECLINED, etc.)

**Response (200):**
```json
{
  "shipments": [...],
  "count": 5
}
```

### 7. Get Specific Shipment
```http
GET /api/shipments/:id
Authorization: Bearer <token>
```

### 8. Update Shipment (PENDING only)
```http
PUT /api/shipments/:id
Authorization: Bearer <token>
Content-Type: application/json
```

### 9. Cancel Shipment
```http
DELETE /api/shipments/:id
Authorization: Bearer <token>
```

---

## 👨‍💼 Admin Shipment Endpoints

### 10. List All Shipments (Admin)
```http
GET /api/admin/shipments?approval_status=PENDING
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `status` (optional)
- `approval_status` (optional)
- `payment_status` (optional)
- `user_id` (optional)

### 11. Get Shipment by ID (Admin)
```http
GET /api/admin/shipments/:id
Authorization: Bearer <admin_token>
```

### 12. Approve Shipment
```http
POST /api/admin/shipments/:id/approve
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "admin_notes": "Approved - all documents verified"
}
```

**Response (200):**
```json
{
  "message": "Shipment approved and invoice generated",
  "shipment": {
    "status": "UNPAID",
    "approval_status": "APPROVED",
    ...
  },
  "invoice": {
    "invoice_number": "INV-2025-00001",
    "status": "UNPAID",
    "total_amount": 2770.63,
    ...
  }
}
```

**Auto-Actions:**
- ✅ Shipment status → APPROVED → UNPAID
- ✅ Invoice auto-generated with calculated charges
- ✅ Freight charges calculated based on weight/volume, mode, service type

### 13. Decline Shipment
```http
POST /api/admin/shipments/:id/decline
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "admin_notes": "Missing required documentation"
}
```

---

## 💰 Invoice Endpoints

### 14. List User's Invoices
```http
GET /api/invoices
Authorization: Bearer <token>
```

### 15. Get Specific Invoice
```http
GET /api/invoices/:id
Authorization: Bearer <token>
```

### 16. Download Invoice PDF
```http
GET /api/invoices/:id/pdf
Authorization: Bearer <token>
```

**Response:** PDF file download (`Invoice_INV-2025-00001.pdf`)

### 17. Mark Invoice as Paid
```http
POST /api/invoices/:id/pay
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "payment_method": "Bank Transfer",
  "payment_reference": "TXN-123456789",
  "payment_notes": "Paid via wire transfer"
}
```

**Response (200):**
```json
{
  "message": "Payment recorded and Bill of Lading generated",
  "invoice": {
    "status": "PAID",
    "paid_date": "2025-12-29T00:00:00Z",
    ...
  },
  "bill_of_lading": {
    "bl_number": "BL-2025-00001",
    "status": "ISSUED",
    ...
  }
}
```

**Auto-Actions:**
- ✅ Invoice status → PAID
- ✅ Shipment status → PAID → IN_TRANSIT
- ✅ Bill of Lading auto-generated

### 18. List All Invoices (Admin)
```http
GET /api/admin/invoices?status=UNPAID
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `status` (optional)
- `user_id` (optional)

### 19. Update Invoice Charges (Admin)
```http
PUT /api/admin/invoices/:id
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "freight_charges": 1200.00,
  "fuel_surcharge": 180.00,
  "insurance_charges": 1000.00,
  "customs_clearance_charges": 150.00,
  "handling_charges": 50.00,
  "documentation_charges": 25.00,
  "storage_charges": 0,
  "other_charges": 0,
  "tax_rate": 10.0,
  "discount_amount": 0
}
```

---

## 📄 Bill of Lading Endpoints

### 20. List User's Bills of Lading
```http
GET /api/bills-of-lading
Authorization: Bearer <token>
```

### 21. Get Specific Bill of Lading
```http
GET /api/bills-of-lading/:id
Authorization: Bearer <token>
```

### 22. Download BL PDF
```http
GET /api/bills-of-lading/:id/pdf
Authorization: Bearer <token>
```

**Response:** PDF file download (`BillOfLading_BL-2025-00001.pdf`)

### 23. List All BLs (Admin)
```http
GET /api/admin/bills-of-lading?status=ISSUED
Authorization: Bearer <admin_token>
```

### 24. Update BL Details (Admin)
```http
PUT /api/admin/bills-of-lading/:id
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "vessel_name": "MAERSK ESSEX",
  "voyage_number": "V2025-001",
  "carrier_name": "Maersk Line",
  "carrier_scac_code": "MAEU",
  "booking_number": "BOOK-2025-001",
  "container_numbers": "MAEU1234567, MAEU1234568",
  "seal_numbers": "SEAL001, SEAL002"
}
```

---

## 🏥 Health Check

### 25. Health Check
```http
GET /api/health
```

**Response (200):**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

---

## 🔄 Complete Workflow Example

```bash
# 1. User creates shipment
curl -X POST http://localhost:8080/api/shipments \
  -H "Authorization: Bearer <user_token>" \
  -H "Content-Type: application/json" \
  -d '{ ... shipment data ... }'

# 2. Admin approves (auto-generates invoice)
curl -X POST http://localhost:8080/api/admin/shipments/<id>/approve \
  -H "Authorization: Bearer <admin_token>" \
  -d '{"admin_notes":"Approved"}'

# 3. User downloads invoice PDF
curl -X GET http://localhost:8080/api/invoices/<id>/pdf \
  -H "Authorization: Bearer <user_token>" \
  --output invoice.pdf

# 4. User pays invoice (auto-generates BL)
curl -X POST http://localhost:8080/api/invoices/<id>/pay \
  -H "Authorization: Bearer <user_token>" \
  -d '{"payment_method":"Bank Transfer","payment_reference":"TXN-123"}'

# 5. User downloads BL PDF
curl -X GET http://localhost:8080/api/bills-of-lading/<id>/pdf \
  -H "Authorization: Bearer <user_token>" \
  --output bill_of_lading.pdf

# 6. Admin updates BL with vessel details
curl -X PUT http://localhost:8080/api/admin/bills-of-lading/<id> \
  -H "Authorization: Bearer <admin_token>" \
  -d '{"vessel_name":"MAERSK ESSEX","voyage_number":"V2025-001"}'
```

---

## 📊 Status Flow

```
PENDING → APPROVED → UNPAID → PAID → IN_TRANSIT → DELIVERED
   ↓
DECLINED
   ↓
CANCELLED
```

**Status Transitions:**
- `PENDING` → `APPROVED` (admin approval)
- `PENDING` → `DECLINED` (admin decline)
- `APPROVED` → `UNPAID` (invoice generated)
- `UNPAID` → `PAID` (payment received)
- `PAID` → `IN_TRANSIT` (BL issued)
- `IN_TRANSIT` → `DELIVERED` (shipment completed)
- Any → `CANCELLED` (user/admin cancellation)
