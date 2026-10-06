---
account_id: "olympus-005"
company_name: "Artemis Aerospace Corporation"
account_tier: "High Mid-Market"
contract_duration_years: 1
contract_start_date: "2026-05-15"
contract_end_date: "2027-05-15"
payment_cadence: "Quarterly"
allocated_seats: 50
base_seat_price_per_year: 1020 # Reduced price point for Partial Suite access
upfront_discount_percentage: 0
custom_engineering_fee: 10000
annual_contract_value: 61000 # Recalculated total account revenue
access_scope_full_suite: false
access_scope_custom_analytics: true
custom_sla_response_hours: 4

# Corporate Signatories & Context
governing_jurisdiction: "Acropolis of Athens, Greece"
provider_entity: "Olympus CloudBase Inc."
provider_signatory: "Kronos, Managing Titan of Global Infrastructure Operations"
customer_signatory: "Atalanta, Agile Operations Signatory"
---

# {{provider_entity}} – CLOUD INFRASTRUCTURE & SERVICES CONTRACT

This Cloud Infrastructure & Services Contract ("Contract"), which includes the Master Terms of Service incorporated directly below, is entered into as of the {{contract_start_date}} by and between **{{provider_entity}}** ("Provider") and the Customer designated in the configuration schema header above: **{{company_name}}** ("Customer").

## 1. LICENSED SERVICES & FEATURE CONFIGURATION
Subject to the billing parameters defined in the configuration schema, Customer is granted platform tokens to access the following infrastructure blocks:
- **Core Cloud Compute Nodes:** Enabled (Standard across all accounts)
- **Automated Load Balancing Framework:** Enabled (Standard across all accounts)
- **Full Suite Advanced Monitoring Dashboard:** Configured via feature flag [{{access_scope_full_suite}}]
- **Custom Predictive Analytics Engine:** Configured via feature flag [{{access_scope_custom_analytics}}]

## 2. SUBSCRIPTION TIMELINE & BILLING CADENCE
- **Contract Duration:** This Contract binds both parties to a {{contract_duration_years}} year term, beginning on {{contract_start_date}} and expiring on {{contract_end_date}}.
- **Payment Structure:** Invoices will be generated and processed strictly on a {{payment_cadence}} basis. 
- **Strategic Discounts:** If payment cadence is set to 'Annual', an upfront strategic discount of {{upfront_discount_percentage}}% is applied directly to the base seat subscription rate. Monthly and quarterly payment structures do not qualify for upfront mitigation discounts.
- **Custom Engineering Fees:** Specialized integration pipelines, custom hardware optimization scripts, or unique architecture setups are itemized as a one-time {{custom_engineering_fee}} fee and billed upon contract execution.

## 3. AUTHORIZING EXECUTIVE SIGNATURES
By executing this agreement under the parameters defined in the active configuration header, the parties agree to be bound by the specific service metrics above and the Master Terms of Service set forth below.

**For Provider:** {{provider_signatory}}  
**For Customer:** {{customer_signatory}}  

---

# MASTER TERMS OF SERVICE (TOS)

## 1. INTELLECTUAL PROPERTY & SCOPE OF SERVICE

### 1.1 License Grant
Subject to the terms and conditions of this Agreement, Provider grants Customer a non-exclusive, non-transferable, non-sublicensable, revocable right to access and use the Services during the active subscription term solely for Customer's internal business operations.

### 1.2 Usage Restrictions
Customer shall not, and shall not permit any third party to: (a) reverse engineer, decompile, or disassemble the API pathways or underlying orchestration code of the Services; (b) bypass or breach any security device or protection used by the Services; or (c) input or upload malicious code, scripts, or malware into the Olympus CloudBase compute clusters.

## 2. DATA PRIVACY, SECURITY & CONFIDENTIALITY

### 2.1 Confidential Information
Each party agrees to protect the other's non-public financial, technical, or business information ("Confidential Information") with the same degree of care it uses to protect its own secrets, but no less than reasonable care. Confidential Information shall not be disclosed to third parties without prior written consent.

### 2.2 Data Ownership & Privacy Addendum (DPA)
Customer retains all right, title, and interest in and to any developer log data, configurations, or application code metadata uploaded into the cloud environment. Provider maintains administrative, physical, and technical safeguards designed to protect the security, confidentiality, and integrity of Customer data. 

### 2.3 Security Breach Notification
In the event of a confirmed unauthorized access or exposure of Customer data within the Provider’s compute nodes, Provider shall notify Customer without undue delay, and no later than seventy-two (72) hours following confirmation of the security incident.

## 3. INDEMNIFICATION

### 3.1 Provider Intellectual Property Indemnity
Provider shall defend, indemnify, and hold harmless Customer from and against any third-party claims, suits, or demands alleging that the core Services infringe upon a valid United States patent, copyright, or trademark. If a claim is raised, Provider may, at its option, procure the right for Customer to continue using the platform or modify the Services to render them non-infringing.

### 3.2 Customer Indemnity
Customer shall defend, indemnify, and hold harmless Provider from and against any claims, losses, or liabilities arising out of or relating to: (a) Customer’s violation of the usage restrictions outlined in Section 1.2; or (b) any data or proprietary code uploaded into the environment that violates third-party intellectual property or privacy rights.

## 4. LIMITATION OF LIABILITY

### 4.1 Waiver of Consequential Damages
IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, PUNITIVE, OR CONSEQUENTIAL DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF REVENUE, LOSS OF PROFITS, DATA CORRUPTION, OR BUSINESS INTERRUPTION, ARISING OUT OF OR IN CONNECTION WITH THIS AGREEMENT, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

### 4.2 Liability Cap
TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE TOTAL AGGREGATE LIABILITY OF EITHER PARTY FOR ANY AND ALL CLAIMS ARISING OUT OF OR RELATED TO THIS AGREEMENT, WHETHER IN CONTRACT, TORT, OR OTHERWISE, SHALL BE STRICTLY CAPPED AT AND SHALL NOT EXCEED THE TOTAL FEES PAID BY CUSTOMER TO PROVIDER IN THE TWELVE (12) MONTH PERIOD IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO LIABILITY.

## 5. GOVERNING LAW & JURISDICTION

### 5.1 Governing Law
This Agreement, and all disputes, interpretations, or claims arising out of or in connection with it, shall be governed by, construed, and enforced strictly in accordance with the laws, decrees, and jurisdiction of the **{{governing_jurisdiction}}**, without giving effect to any modern cloud borders or choice of law principles.
