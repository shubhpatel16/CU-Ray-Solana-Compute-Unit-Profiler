A **production-ready** full-stack application for analyzing and visualizing Solana compute unit consumption. Includes Anchor smart contract, Rust API backend, and Next.js frontend.

---

## 🏗️ Architecture

```
┌─────────────────┐
│  Next.js UI     │  ← Beautiful frontend with live parsing
│  (Port 3000)    │
└────────┬────────┘
         │
         │ HTTP POST /api/analyze
         ↓
┌─────────────────┐
│  Rust API       │  ← Fast log parser & analyzer
│  (Port 8080)    │
└────────┬────────┘
         │
         │ Parses logs from
         ↓
┌─────────────────┐
│  Anchor Program │  ← On-chain CU profiler
│  (Solana)       │
└─────────────────┘
```

---

## 📦 Project Structure

```
cu-profiler/
├── programs/cu-profiler/     # Solana Anchor program
│   └── src/lib.rs           # CU profiling logic
├── api/                     # Rust backend API
│   └── src/main.rs         # Log parser & HTTP server
├── frontend/               # Next.js frontend
│   ├── app/
│   │   ├── page.tsx       # Main UI page
│   │   └── layout.tsx     # Root layout
│   └── components/
│       ├── editor-panel.tsx    # Log input
│       ├── results-table.tsx   # CU breakdown table
│       ├── summary-card.tsx    # Total CU display
│       └── app-header.tsx      # Header bar
├── tests/                  # Anchor TypeScript tests
└── README.md              # This file
```

---

## 🚀 Quick Start

### Prerequisites

```bash
# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.18.0/install)"

# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Node.js (v18+)
# Use nvm or download from nodejs.org

# Install Anchor CLI
cargo install --git https://github.com/coral-xyz/anchor avm --locked
avm install latest
avm use latest
```

### Installation

```bash
# Clone the repository
git clone <your-repo>
cd cu-profiler

# Install Node dependencies
yarn install

# Build the Anchor program
anchor build

# Install frontend dependencies
cd frontend && yarn install && cd ..
```

---

## 🏃 Running the Full Stack

### Terminal 1: Start Local Validator

```bash
solana-test-validator
```

### Terminal 2: Deploy & Test Anchor Program

```bash
# Deploy program
anchor deploy

# Run tests to generate sample logs
anchor test --skip-local-validator
```

### Terminal 3: Start Rust API

```bash
# From project root
cd api
cargo run

# API will start on http://localhost:8080
```

### Terminal 4: Start Frontend

```bash
cd frontend
yarn dev

# Frontend will start on http://localhost:3000
```

---

## 🎯 How to Use

### 1. **Run the Anchor Test**

```bash
anchor test --skip-local-validator
```

This will output logs like:

```
CU_PROFILE: INSTRUCTION_START: 200000
CU_PROFILE: ACCOUNT_LOAD_CONSUMED: 12000
CU_PROFILE: MATH_CALC_CONSUMED: 15000
CU_PROFILE: CRYPTO_CONSUMED: 14000
CU_PROFILE: TOKEN_TRANSFER_CONSUMED: 21000
CU_PROFILE: EVENT_PROCESS_CONSUMED: 38000
CU_PROFILE: SYSTEM_OPS_CONSUMED: 9000
CU_PROFILE: TOTAL_CONSUMED: 150000
```

### 2. **Copy Logs to Frontend**

- Open http://localhost:3000
- Paste the logs into the text area
- Click "Analyze Logs"

### 3. **View Results**

The frontend will display:
- ✅ **Total CU Consumption**
- ✅ **Estimated Transaction Fee**
- ✅ **Detailed Breakdown** (expandable rows with sub-operations)

---

## 🔍 Profiled Operations

The Anchor program profiles **6 major operation types**:

| Operation | Description | Typical CU Range |
|-----------|-------------|------------------|
| **Account Load** | Memory allocation & deserialization | 5,000 - 15,000 |
| **Math Calculations** | Price calculations, slippage checks | 10,000 - 20,000 |
| **Cryptographic Ops** | SHA256 hashing, signatures | 12,000 - 18,000 |
| **Token Transfers** | Balance updates, transfer execution | 15,000 - 30,000 |
| **Event Processing** | Queue parsing, event aggregation | 25,000 - 50,000 |
| **System Operations** | Rent calculations, syscalls | 5,000 - 12,000 |

---

## 🛠️ API Reference

### POST `/api/analyze`

Analyzes Solana transaction logs and returns structured CU metrics.

**Request:**
```json
{
  "logs": "CU_PROFILE: INSTRUCTION_START: 200000\nCU_PROFILE: ACCOUNT_LOAD_CONSUMED: 12000\n..."
}
```

**Response:**
```json
{
  "total_cus": 150000,
  "fee_estimate_sol": 0.000005,
  "rows": [
    {
      "id": "1",
      "label": "Account Load & Deserialization",
      "cu": 12000,
      "percent": 8.0,
      "children": [
        {
          "id": "1-1",
          "label": "Memory allocation",
          "cu": 4000,
          "percent": 2.67
        }
      ]
    }
  ]
}
```

### GET `/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "cu-profiler-api"
}
```

---

## 📊 Frontend Features

### **Editor Panel**
- Syntax-highlighted text area for log input
- Real-time validation
- Loading states during analysis
- Error handling with user-friendly messages

### **Summary Card**
- Total CU consumption display
- Transaction fee estimate (in SOL)
- Formatted with locale-aware number formatting

### **Results Table**
- Hierarchical data display
- Expandable/collapsible rows
- Percentage breakdown
- Responsive design (mobile-friendly)
- Zebra striping for readability

---

## 🧪 Testing

### Run Anchor Tests

```bash
anchor test
```

### Test API Manually

```bash
curl -X POST http://localhost:8080/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "logs": "CU_PROFILE: TOTAL_CONSUMED: 150000\nCU_PROFILE: ACCOUNT_LOAD_CONSUMED: 12000"
  }'
```

### Frontend Development

```bash
cd frontend
yarn dev
# Visit http://localhost:3000
```

---

## 🔧 Customization

### Adding New Profiling Blocks

**1. Update Anchor Program (`programs/cu-profiler/src/lib.rs`):**

```rust
let cu_before = get_remaining_cu();
sol_log(&format!("CU_PROFILE: MY_OP_START: {}", cu_before));

// Your operation here
my_custom_operation();

let cu_after = get_remaining_cu();
sol_log(&format!("CU_PROFILE: MY_OP_CONSUMED: {}", 
    cu_before.saturating_sub(cu_after)));
```

**2. Update API Parser (`api/src/main.rs`):**

```rust
"MY_OP_CONSUMED" => my_op_consumed = value,
```

**3. Update Response Builder:**

```rust
rows.push(Row {
    id: "X".to_string(),
    label: "My Custom Operation".to_string(),
    cu: my_op_consumed,
    percent: (my_op_consumed as f64 / total_f64) * 100.0,
    children: None,
});
```

---

## 🎨 Frontend Styling

Uses **Tailwind CSS** with dark mode by default. Key design tokens:

- `bg-card` - Card backgrounds
- `border-border` - Border colors
- `text-muted-foreground` - Secondary text
- `bg-primary` - Primary action buttons
- `font-mono` - Monospace for numbers

Customize in `frontend/app/globals.css` or `tailwind.config.ts`.

---

## ⚠️ Important Notes

### **CU Measurement Accuracy**
- Measurements use Solana's BPF register r11
- Overhead: ~50-100 CU per measurement
- Simulation CU may differ from on-chain execution

### **API CORS**
- Currently set to `permissive()` for development
- **For production:** Configure specific allowed origins

### **Frontend State Management**
- Uses React custom events for cross-component communication
- No localStorage (not needed for this use case)
- All state is ephemeral (resets on refresh)

---

## 📚 Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Blockchain** | Anchor (Rust) | On-chain CU profiling |
| **Backend** | Actix-web (Rust) | Log parsing & HTTP API |
| **Frontend** | Next.js 14 + React | UI & visualization |
| **Styling** | Tailwind CSS | Responsive design |
| **Fonts** | Geist Sans & Mono | Typography |

---

## 🐛 Troubleshooting

### **"Program not found" error**
```bash
# Rebuild and redeploy
anchor build
anchor deploy
```

### **API connection refused**
```bash
# Check if API is running
curl http://localhost:8080/health

# Restart API
cd api && cargo run
```

### **Frontend not updating**
```bash
# Clear Next.js cache
cd frontend
rm -rf .next
yarn dev
```

### **Anchor test fails**
```bash
# Check validator is running
solana cluster-version

# Restart validator
solana-test-validator --reset
```

---

## 🚢 Deployment

### **API (Backend)**

```bash
# Build release binary
cd api
cargo build --release

# Run with systemd or Docker
./target/release/cu-profiler-api
```

### **Frontend**

```bash
cd frontend

# Build for production
yarn build

# Deploy to Vercel
vercel deploy --prod

# Or run with Node
yarn start
```

### **Anchor Program**

```bash
# Deploy to devnet
anchor deploy --provider.cluster devnet

# Update program ID in Anchor.toml and lib.rs
```

---

## 📄 License

MIT License - feel free to use in your projects!

---

## 🤝 Contributing

Contributions welcome! Areas for improvement:

- [ ] Real-time transaction monitoring
- [ ] Historical CU trend analysis
- [ ] Comparison with other programs
- [ ] Export results to CSV/JSON
- [ ] WebSocket support for live updates
- [ ] Multi-transaction batch analysis

---

## 🌟 Acknowledgments

Built with ❤️ for the Solana developer community.

Special thanks to:
- **Anchor Framework** team
- **Solana Labs** for comprehensive documentation
- **Actix-web** for blazing-fast Rust HTTP