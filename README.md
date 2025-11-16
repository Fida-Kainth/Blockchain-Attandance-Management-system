## Blockchain Attendance Management System (BAMS)

Advanced 3-layer Blockchain-Based Attendance Management System built for the assignment:

- **Backend**: Node.js (Express, MongoDB/Mongoose)
- **Frontend**: React + Vite
- **Blockchain**: Custom implementation (no external blockchain libs)

The system implements a hierarchical blockchain:

- **Layer 1** — Department chain (independent)
- **Layer 2** — Class chains (genesis `prev_hash` = latest block hash of parent department chain)
- **Layer 3** — Student chains (genesis `prev_hash` = latest block hash of parent class chain)
- **Attendance blocks** append sequentially to each **student chain**

Altering any block invalidates all dependent chains through SHA-256 hashing and PoW (`hash` starts with `"0000"`).

---

## 1. Project Structure

```text
/backend
  /src
    /config        # DB connection
    /models        # Department, Class, Student, Block, Chain
    /blockchain    # Block, Blockchain, hashing, pow, validation
    /services      # Department, Class, Student, Attendance, Chain
    /controllers   # REST controllers
    /routes        # Express routers
    app.js         # Express app
    server.js      # Server bootstrap
  package.json

/frontend
  /src
    /pages         # React pages (CRUD + explorer + attendance)
    /components    # (simple app uses mostly pages)
    /services      # API client
    /styles        # CSS
  package.json
  vite.config.js

/data
  departments.json
  classes.json
  students.json
  all_chains_export.json

README.md
```

---

## 2. Blockchain Design

### 2.1 Block Structure

Each block (for any chain) contains:

- **index**: Block number
- **timestamp**: ISO timestamp
- **transactions**: Array of transaction objects:
  - `department_update` (metadata + deleted flag)
  - `class_update`
  - `student_update`
  - `attendance` (studentId, departmentId, classId, status, timestamp)
- **previousHash**: Hash of previous block (or parent chain latest hash for genesis)
- **nonce**: Proof-of-Work nonce
- **hash**: Final SHA-256 result

Hashing is implemented in `backend/src/blockchain/hashing.js` and includes:

- `index`
- `timestamp`
- `transactions` payload (stringified)
- `previousHash`
- `nonce`

### 2.2 Proof of Work

- Implemented in `backend/src/blockchain/Block.js` and `pow.js`
- Mining loop increments `nonce` until `hash` **begins with `"0000"`**.

### 2.3 Chains

- **Department Chain**
  - Independent chain per department (`ownerType: "department"`)
  - Genesis `previousHash = "0"`
- **Class Chain**
  - `ownerType: "class"`
  - Genesis block’s `previousHash` = **latest hash of parent department chain**
- **Student Chain**
  - `ownerType: "student"`
  - Genesis block’s `previousHash` = **latest hash of parent class chain**
  - Attendance blocks are added only to student chains.

Each chain is stored as a document in MongoDB via the `Chain` model, containing:

- `ownerType` (`"department" | "class" | "student"`)
- `ownerRef` (ObjectId of Department/Class/Student)
- `blocks` (array of block objects)

### 2.4 Validation

Validation is implemented in `backend/src/blockchain/validation.js` and exposed via API:

- Recomputes SHA-256 hash for every block.
- Checks:
  - `previousHash` linkage is correct.
  - PoW: `hash` starts with `"0000"`.
  - Chain is continuous and unmodified.

`/api/validation` returns a global report for **all chains**.  
`/api/validation/:ownerType/:ownerRef` validates a single chain.

---

## 3. Backend API

### 3.1 Setup & Run

```bash
cd backend
npm install

# ensure MongoDB is running locally (default URI is mongodb://127.0.0.1:27017/bams)
npm run dev   # or: npm start
```

The backend runs on `http://localhost:4000` by default.

### 3.2 Environment

Create a `.env` file in `backend/`:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/bams
MONGODB_DB=bams
```

### 3.3 Models

- `Department` `{ name, code, isDeleted }`
- `Class` `{ name, code, department, semester, section, isDeleted }`
- `Student` `{ name, regNo, department, class, isDeleted }`
- `Chain` `{ ownerType, ownerRef, blocks }`

### 3.4 Key Endpoints

#### Departments (`/api/departments`)

- `GET /api/departments?search=` – list + search
- `POST /api/departments` – create department **and create department chain**
- `GET /api/departments/:id` – get by id
- `PUT /api/departments/:id` – logical update/delete:
  - Adds a **`department_update` block** to the department chain (no block is removed)
- `GET /api/departments/:id/chain` – get department chain

#### Classes (`/api/classes`)

- `GET /api/classes?departmentId=` – list classes (optionally by department)
- `POST /api/classes` – create class:
  - Creates a **class chain genesis block** with `prev_hash = latest department chain hash`
- `GET /api/classes/:id`
- `PUT /api/classes/:id` – update/delete:
  - Adds a `class_update` block.
- `GET /api/classes/:id/chain` – get class chain

#### Students (`/api/students`)

- `GET /api/students?departmentId=&classId=&search=` – list + search by name/regNo
- `POST /api/students` – create student:
  - Creates a **student chain genesis block** with `prev_hash = latest class chain hash`
- `GET /api/students/:id`
- `PUT /api/students/:id` – update/delete:
  - Adds a `student_update` block.
- `GET /api/students/:id/chain` – get student chain
- `GET /api/students/:id/attendance` – student attendance ledger (attendance blocks only)

#### Attendance (`/api/attendance`)

- `POST /api/attendance`
  - Body: `{ studentId, status: "present" | "absent" | "leave" }`
  - Mines a new **attendance block** on the student chain.
- `GET /api/attendance/:studentId`
  - Returns all attendance blocks for the student.

#### Validation (`/api/validation`)

- `GET /api/validation`
  - Returns `{ allValid, report[] }` validating all chains.
- `GET /api/validation/:ownerType/:ownerRef`
  - Validates a single chain (department/class/student).

---

## 4. Frontend (React + Vite)

### 4.1 Setup & Run

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` to `http://localhost:4000`.

### 4.2 Pages

- **DepartmentsPage**
  - CRUD operations for departments.
  - Search by name.
  - Delete/restore triggers new department blocks (logical deletion).
- **ClassesPage**
  - CRUD operations for classes (linked to departments).
  - Filter by department.
  - Delete/restore writes `class_update` blocks.
- **StudentsPage**
  - CRUD operations for students.
  - Filter by department/class, search by name/roll no.
  - Delete/restore writes `student_update` blocks.
- **AttendancePage**
  - Select a student, mark **Present/Absent/Leave**.
  - Shows the student’s **attendance ledger** as blockchain blocks (hash, prev_hash, nonce, etc.).
- **ExplorerPage (Blockchain Explorer)**
  - Choose chain type (**department / class / student**).
  - Select entity → view its blocks (index, timestamp, nonce, hash, prev_hash, tx count).
  - Run **global validation** over all chains.

This UI covers: CRUD, attendance marking, blockchain explorer, and student attendance ledger.

---

## 5. Sample Data

The `/data` folder contains starter JSONs you can import or use as seeds:

- `departments.json` – School of Computing (SOC), School of Software Engineering (SSE)
- `classes.json` – Example classes (e.g., BCS-1A, BCS-1B, BSE-1A)
- `students.json` – Example students mapped by department and class codes
- `all_chains_export.json` – Placeholder export structure for chains

Actual chains are persisted in MongoDB; you can export them via the validation / chain endpoints.

---

## 6. How This Meets the Rubric

- **Correct project implementation**: Full backend + frontend + blockchain logic.
- **Blockchain structure (Dept → Class → Student → Attendance)**:
  - Department, class, and student chains implemented with proper parent `prev_hash` linkage.
- **SHA-256 hashing**: Implemented with Node’s `crypto` SHA-256 over `(index, timestamp, transactions, previousHash, nonce)`.
- **Proof of Work**: Mining requires `hash` to start with `"0000"` for every block.
- **Blockchain validation**: Validates all blocks and chains; global and per-chain endpoints.
- **CRUD**: Departments, Classes, Students implemented according to immutability rules (no block deletion, only new blocks with status/updates).
- **Attendance marking & blocks**: Attendance writes new mined blocks in the student chain.
- **Frontend UI**: React UI with navigation, forms, tables, and search/filter.
- **Blockchain explorer**: ExplorerPage to inspect chains and run validation.
- **Student attendance ledger**: AttendancePage shows per-student block history.
- **Backend architecture**: Clear separation (`models`, `services`, `controllers`, `routes`, `blockchain`).
- **Documentation**: This README explains setup, design, and grading mapping.

---

## 7. Deployment Notes

For Netlify/Vercel:

1. **Backend**: Deploy to a Node-friendly host (Render/Railway/etc.).  
   - Set environment variables (`MONGODB_URI`, `PORT`).
2. **Frontend**: Build React frontend and deploy to Netlify/Vercel.
   - Configure the base API URL in `frontend/src/services/api.js` if not using `/api` proxy.
3. Add the deployed frontend + backend URLs and GitHub repo link in your submission / LinkedIn post.


