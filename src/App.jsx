import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase.js";

/* =========================================================
   FIXORA TECHNOLOGIES — GLOBAL PREMIUM EDITION
   Built for businesses. Ready for the world.
   ========================================================= */

const modules = {
  customers: {
    title: "Customers", singular: "Customer",
    description: "Build relationships. Manage every customer in one place.",
    icon: "♙", table: "customers",
    fields: [
      { name: "name", label: "Full name", required: true },
      { name: "email", label: "Email address", type: "email" },
      { name: "phone", label: "Phone number" },
      { name: "service", label: "Service" }
    ]
  },
  enquiries: {
    title: "Enquiries", singular: "Enquiry",
    description: "Every conversation is an opportunity.",
    icon: "✉", table: "enquiries",
    fields: [
      { name: "customer_name", label: "Customer name", required: true },
      { name: "email", label: "Email address", type: "email" },
      { name: "service", label: "Service required" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "status", label: "Status", type: "select",
        options: ["New", "Contacted", "In Progress", "Converted", "Closed"] }
    ]
  },
  jobs: {
    title: "Jobs", singular: "Job",
    description: "Plan work. Track progress. Deliver with confidence.",
    icon: "▣", table: "jobs",
    fields: [
      { name: "title", label: "Job title", required: true },
      { name: "customer_name", label: "Customer name" },
      { name: "service", label: "Service" },
      { name: "scheduled_date", label: "Scheduled date", type: "date" },
      { name: "status", label: "Status", type: "select",
        options: ["Pending", "Scheduled", "In Progress", "Completed", "Cancelled"] }
    ]
  },
  quotes: {
    title: "Quotes", singular: "Quote",
    description: "Create, organise and manage customer quotations.",
    icon: "▤", table: "quotes",
    fields: [
      { name: "customer_name", label: "Customer name", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "amount", label: "Amount (£)", type: "number", required: true },
      { name: "status", label: "Status", type: "select",
        options: ["Draft", "Sent", "Accepted", "Declined", "Expired"] }
    ]
  },
  invoices: {
    title: "Invoices", singular: "Invoice",
    description: "Keep financial records clear and organised.",
    icon: "▧", table: "invoices",
    fields: [
      { name: "invoice_number", label: "Invoice number", required: true },
      { name: "customer_name", label: "Customer name", required: true },
      { name: "amount", label: "Amount (£)", type: "number", required: true },
      { name: "due_date", label: "Due date", type: "date" },
      { name: "status", label: "Status", type: "select",
        options: ["Draft", "Sent", "Paid", "Overdue", "Cancelled"] }
    ]
  }
};

const navigation = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "customers", label: "Customers", icon: "♙" },
  { id: "enquiries", label: "Enquiries", icon: "✉" },
  { id: "jobs", label: "Jobs", icon: "▣" },
  { id: "quotes", label: "Quotes", icon: "▤" },
  { id: "invoices", label: "Invoices", icon: "▧" },
  { id: "ai", label: "AI Assistant", icon: "✧" }
];

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
  font-family:'DM Sans',sans-serif;
  color:#edf5ff;
  background:#070e1b;
  font-synthesis:none;
  text-rendering:optimizeLegibility;
  -webkit-font-smoothing:antialiased;
}
*{box-sizing:border-box}
body{margin:0;min-width:320px;background:#070e1b}
button,input,textarea,select{font:inherit}
button{cursor:pointer}
button:disabled{opacity:.5;cursor:not-allowed}
button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid #54e5d2;outline-offset:3px}
a{color:inherit;text-decoration:none}
.app{min-height:100vh;background:#070e1b;color:#edf5ff}
.page-width{width:min(1240px,calc(100% - 48px));margin:auto}

/* BRAND */
.brand{display:flex;align-items:center;gap:12px;font:800 22px Manrope,sans-serif;letter-spacing:-.8px;color:#fff}
.brand-mark{width:45px;height:45px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#123c50,#087e83 65%,#523e9d);border:1px solid #53e6d455;box-shadow:0 0 28px #1dd9c52b;flex:none}
.brand-mark svg{width:30px;height:30px}
.brand small{display:block;color:#86a5b5;font-size:9px;letter-spacing:3px;margin-top:3px;font-weight:700}

/* BUTTONS */
.btn{border:1px solid transparent;border-radius:11px;padding:12px 19px;font-weight:800;font-size:12px;transition:.2s}
.btn:hover{transform:translateY(-2px);filter:brightness(1.1)}
.btn-primary{background:linear-gradient(110deg,#10b9aa,#087f92);color:#fff;box-shadow:0 8px 28px #08b7a533}
.btn-dark{background:#15283c;color:#fff}
.btn-light{background:#1a2a40;color:#c8d9e9;border-color:#ffffff12}
.btn-outline{background:transparent;color:#eaf8ff;border-color:#ffffff45}
.btn-danger{background:#4a202c;color:#ffb8c1;border-color:#ff879522}
.text-button{border:0;background:none;color:#54dfd0;font-weight:800;padding:0}

/* GLOBAL BACKGROUND */
.glow-bg{position:relative;isolation:isolate;overflow:hidden}
.glow-bg:before{content:"";position:absolute;z-index:-1;width:650px;height:650px;border-radius:50%;background:radial-gradient(circle,#087f8350 0%,#087f8315 38%,transparent 70%);top:-260px;right:-190px;pointer-events:none}
.glow-bg:after{content:"";position:absolute;z-index:-1;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,#6545a52c 0%,transparent 70%);bottom:-250px;left:-180px;pointer-events:none}

/* PUBLIC HOME */
.public-nav{height:88px;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:2}
.nav-actions{display:flex;align-items:center;gap:12px}
.hero{background:radial-gradient(ellipse at 80% 40%,#124c5b 0%,transparent 38%),radial-gradient(ellipse at 15% 85%,#37265b55 0%,transparent 40%),linear-gradient(130deg,#07111f,#0a1b2d 55%,#071c2b);color:#fff;overflow:hidden;position:relative;border-top:1px solid #ffffff0b;border-bottom:1px solid #ffffff12}
.hero:before{content:"";position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:55px 55px;mask-image:linear-gradient(to bottom,black,transparent 90%);pointer-events:none}
.hero-inner{min-height:650px;display:grid;grid-template-columns:1.02fr .98fr;align-items:center;gap:30px;padding-top:55px;padding-bottom:65px;position:relative}
.eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:10px;letter-spacing:2.4px;font-weight:800;color:#5be5d3;text-transform:uppercase}
.eyebrow:before{content:'';width:24px;height:1px;background:#5be5d3}
.hero h1{font:800 clamp(45px,5.6vw,73px)/1.07 Manrope,sans-serif;letter-spacing:-4px;margin:23px 0}
.hero h1 span{background:linear-gradient(100deg,#5de7d5,#72b9ff 55%,#c39cff);background-clip:text;-webkit-background-clip:text;color:transparent}
.hero-copy{color:#a9bdce;font-size:15px;line-height:1.95;max-width:510px}
.hero-buttons{display:flex;gap:12px;margin-top:30px;flex-wrap:wrap}
.hero-note{font-size:10px;color:#7892a7;margin-top:22px;letter-spacing:.3px}
.hero-visual{position:relative;min-width:0;display:grid;place-items:center;min-height:450px}
.globe-art{width:min(440px,100%);aspect-ratio:1;border-radius:50%;position:relative;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#1a6c78,#102d48 45%,#081526 72%);box-shadow:inset -30px -30px 80px #020915,0 0 65px #13b9ae25,0 0 150px #2864a122}
.globe-art:before,.globe-art:after{content:"";position:absolute;border:1px solid #61e5d455;border-radius:50%;inset:9%;transform:rotate(-25deg) scaleX(.42)}
.globe-art:after{transform:rotate(35deg) scaleX(.65);border-color:#8c9dff55}
.globe-grid{position:absolute;inset:13%;border:1px solid #68d9dc44;border-radius:50%;background:repeating-linear-gradient(0deg,transparent 0 31px,#66d9dc24 32px 33px),repeating-linear-gradient(90deg,transparent 0 31px,#66d9dc24 32px 33px);mask-image:radial-gradient(ellipse,black 50%,transparent 72%);transform:rotate(-20deg)}
.globe-core{width:43%;height:43%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5ce5d2,#167e90 40%,#102d4b 78%);box-shadow:0 0 55px #38e2d45b,inset -20px -15px 35px #07182c;display:grid;place-items:center;position:relative}
.globe-core svg{width:60%;height:60%;filter:drop-shadow(0 0 12px #8afff0)}
.orbit{position:absolute;inset:2%;border:1px solid #54d9cf45;border-radius:50%;transform:rotate(-25deg) scaleY(.32)}
.orbit.two{inset:-5%;transform:rotate(38deg) scaleY(.52);border-color:#9b8aff55}
.orbit-dot{position:absolute;width:10px;height:10px;border-radius:50%;background:#6af3df;box-shadow:0 0 18px #6af3df;top:19%;right:18%}
.globe-caption{position:absolute;bottom:0;right:0;background:#10283dc9;border:1px solid #ffffff1b;backdrop-filter:blur(15px);padding:14px 18px;border-radius:14px;box-shadow:0 15px 45px #0004}
.globe-caption strong{display:block;font:800 13px Manrope;color:#fff}
.globe-caption small{display:block;color:#91aabd;font-size:9px;margin-top:4px;letter-spacing:1px}
.hero-pill{display:inline-flex;align-items:center;gap:8px;border:1px solid #53dcca45;background:#0e46484c;border-radius:30px;padding:8px 13px;color:#8beadd;font-size:10px;font-weight:800;letter-spacing:.8px}
.hero-pill i{width:6px;height:6px;background:#5ce6cf;border-radius:50%;box-shadow:0 0 10px #5ce6cf}

/* LANDING PREVIEW */
.preview-window{background:linear-gradient(145deg,#14283d,#0d1b2d);border:1px solid #ffffff20;border-radius:18px;box-shadow:0 30px 90px #0008;overflow:hidden;transform:perspective(1000px) rotateY(-5deg)}
.preview-top{height:43px;background:#152a40;border-bottom:1px solid #ffffff12;display:flex;align-items:center;padding:0 14px;gap:6px}
.dot{width:7px;height:7px;border-radius:50%;background:#526b7e}
.preview-body{padding:20px;color:#edf7ff}
.preview-title{font:800 15px Manrope;margin-bottom:5px}
.preview-sub{font-size:10px;color:#8fa6ba}
.preview-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:18px}
.preview-stat{background:#1b3149;border:1px solid #ffffff12;border-radius:10px;padding:13px}
.preview-stat small{display:block;color:#8fa8ba;font-size:9px}
.preview-stat strong{display:block;font:800 21px Manrope;margin-top:7px;color:#fff}
.preview-chart{margin-top:14px;background:#172c42;border:1px solid #ffffff12;border-radius:10px;padding:13px}
.chart-bars{height:80px;display:flex;align-items:end;gap:8px;margin-top:10px}
.chart-bars i{flex:1;background:linear-gradient(#56e4d0,#087e9a);border-radius:4px 4px 0 0}
.preview-label{font-size:9px;color:#839caf}

/* PUBLIC SECTIONS */
.section{padding:85px 0;background:#091321}
.section-heading{text-align:center;max-width:660px;margin:0 auto 42px}
.section-heading h2{font:800 35px Manrope;letter-spacing:-1.3px;margin:14px 0;color:#f0f7ff}
.section-heading p{color:#8fa4b8;line-height:1.8;font-size:13px}
.feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.feature-card{position:relative;overflow:hidden;background:linear-gradient(145deg,#15283c,#0e1b2b);border:1px solid #ffffff12;border-radius:17px;padding:25px;min-height:190px;transition:.25s}
.feature-card:hover{transform:translateY(-5px);border-color:#38d6c655;box-shadow:0 15px 40px #0003}
.feature-icon{width:44px;height:44px;background:linear-gradient(145deg,#164e58,#273c70);color:#70e8d9;border:1px solid #55d9d333;border-radius:13px;display:grid;place-items:center;font-size:20px}
.feature-card h3{font:800 15px Manrope;margin:18px 0 8px;color:#edf6ff}
.feature-card p{font-size:12px;color:#8fa4b8;line-height:1.8;margin:0}
.public-cta{position:relative;overflow:hidden;background:radial-gradient(ellipse at 85% 20%,#185b67,#122c45 45%,#101d35);border:1px solid #ffffff20;border-radius:22px;padding:55px;text-align:center;box-shadow:0 20px 70px #0003}
.public-cta h2{font:800 34px Manrope;margin:14px 0;color:#fff}
.public-cta p{color:#b0c3d4;line-height:1.7;font-size:13px}
.footer{padding:28px 0;border-top:1px solid #ffffff12;color:#8196aa;font-size:10px;background:#070e1b}
.footer-inner{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}

/* AUTH */
.auth-page{min-height:100vh;background:radial-gradient(ellipse at 85% 10%,#164d5b 0%,transparent 38%),radial-gradient(ellipse at 10% 90%,#4c2b73 0%,transparent 36%),#07111f;display:grid;place-items:center;padding:25px;position:relative;overflow:hidden}
.auth-card{width:min(450px,100%);background:linear-gradient(145deg,#172c43ed,#0d1b2ded);border:1px solid #ffffff1b;border-radius:22px;padding:35px;box-shadow:0 25px 90px #0008;backdrop-filter:blur(18px)}
.auth-card h1{font:800 28px Manrope;letter-spacing:-.8px;margin:30px 0 7px;color:#fff}
.muted{color:#9bb0c2;font-size:12px;line-height:1.8}
.form-field{display:flex;flex-direction:column;gap:8px;margin:15px 0}
.form-field label{font-size:11px;font-weight:800;color:#b7c9d9}
.form-field input,.form-field textarea,.form-field select,.search-input{width:100%;border:1px solid #ffffff1b;border-radius:10px;padding:12px 13px;background:#0c1a2b;color:#eef7ff;font-size:12px;min-width:0}
.form-field input::placeholder,.form-field textarea::placeholder,.search-input::placeholder{color:#657d92}
.form-field select option{background:#10243a;color:#fff}
.form-field textarea{min-height:95px;resize:vertical}
.form-field input:focus,.form-field textarea:focus,.form-field select:focus,.search-input:focus{border-color:#31cabb;outline:3px solid #159b9618}
.auth-submit{width:100%;margin-top:12px}
.auth-switch{text-align:center;font-size:11px;color:#8da4b8;margin-top:22px}
.auth-error,.error-text{background:#48242e;border:1px solid #a64d5b55;color:#ffb9c1;padding:11px 13px;border-radius:9px;font-size:11px;margin:12px 0}
.alert{font-size:11px;color:#8beadd;background:#103c42;border:1px solid #39cbbb38;padding:12px 14px;border-radius:10px;line-height:1.7}

/* DASHBOARD */
.dashboard-shell{min-height:100vh;background:radial-gradient(ellipse at 80% 0%,#17344a55,transparent 35%),#080f1d;color:#eaf3fc;position:relative}
.dashboard-shell:before{content:"";position:fixed;right:-120px;bottom:-180px;width:480px;height:480px;border-radius:50%;border:1px solid #39d9cb0c;box-shadow:0 0 0 40px #39d9cb06,0 0 0 80px #39d9cb04,0 0 0 120px #39d9cb03;pointer-events:none;z-index:0}
.sidebar{position:fixed;inset:0 auto 0 0;width:250px;background:linear-gradient(180deg,#101f33,#0b1728 75%,#101b30);border-right:1px solid #ffffff12;padding:25px 17px;display:flex;flex-direction:column;z-index:10}
.sidebar .brand{padding:0 7px 30px}
.sidebar-label{font-size:9px;letter-spacing:2px;color:#66849b;font-weight:800;padding:13px 10px 10px}
.side-link{width:100%;border:1px solid transparent;background:transparent;color:#9cb0c2;display:flex;align-items:center;gap:12px;padding:12px 13px;border-radius:10px;text-align:left;font-size:11px;font-weight:700;margin:3px 0;transition:.2s}
.side-link:hover{background:#ffffff0b;color:#fff;border-color:#ffffff0a}
.side-link.active{background:linear-gradient(100deg,#087e83,#176c83 70%,#394c87);color:white;box-shadow:0 7px 25px #087e8340;border-color:#7ce8dc2b}
.side-icon{width:20px;text-align:center;font-size:16px}
.sidebar-bottom{margin-top:auto;border-top:1px solid #ffffff13;padding-top:17px}
.user-mini{display:flex;align-items:center;gap:10px;padding:10px}
.avatar{width:35px;height:35px;border-radius:12px;background:linear-gradient(145deg,#0c8c89,#4558a4);color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none;box-shadow:0 4px 15px #087e8333}
.user-mini strong{display:block;font-size:10px;color:white;max-width:145px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.user-mini small{display:block;color:#7891a6;font-size:9px;margin-top:4px;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.main-area{margin-left:250px;min-height:100vh;position:relative;z-index:1}
.topbar{height:76px;background:#0d1a2bdc;border-bottom:1px solid #ffffff12;backdrop-filter:blur(18px);display:flex;align-items:center;justify-content:space-between;padding:0 32px;position:sticky;top:0;z-index:5}
.topbar-title{font:800 14px Manrope;color:#eaf5ff;display:flex;align-items:center}
.topbar-right{display:flex;align-items:center;gap:14px}
.topbar-date{font-size:10px;color:#8299ad}
.content{padding:31px 32px 55px;max-width:1550px;margin:auto}
.page-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;margin-bottom:25px;flex-wrap:wrap}
.page-heading h1{font:800 25px Manrope;letter-spacing:-.8px;margin:0 0 8px;color:#f1f7ff}
.page-heading p{margin:0;color:#8da4b9;font-size:11px;line-height:1.7}
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
.stat-card{position:relative;overflow:hidden;background:linear-gradient(145deg,#172b42,#101d30);border:1px solid #ffffff12;border-radius:15px;padding:19px;min-width:0;box-shadow:0 10px 35px #0002}
.stat-card:after{content:"";position:absolute;width:100px;height:100px;border-radius:50%;right:-40px;bottom:-55px;background:#1ac8ba12;filter:blur(2px)}
.stat-top{display:flex;justify-content:space-between;align-items:center}
.stat-label{font-size:10px;color:#91a7ba;font-weight:700}
.stat-icon{width:34px;height:34px;border-radius:11px;background:#087e8329;color:#6de2d2;display:grid;place-items:center;font-size:16px;border:1px solid #40d4c32c}
.stat-value{font:800 26px Manrope;letter-spacing:-1px;margin-top:15px;color:#f5fbff}
.stat-foot{font-size:9px;color:#7892a8;margin-top:5px}
.panel{background:linear-gradient(145deg,#14263b,#0f1d30);border:1px solid #ffffff13;border-radius:15px;overflow:hidden;box-shadow:0 12px 35px #0002}
.panel-header{padding:18px 20px;border-bottom:1px solid #ffffff10;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.panel-header h3{font:800 13px Manrope;margin:0;color:#edf6ff}
.panel-header p{font-size:9px;color:#8299ad;margin:5px 0 0}
.panel-body{padding:19px 20px}
.overview-grid{display:grid;grid-template-columns:1.25fr .75fr;gap:17px}
.activity-row{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid #ffffff0d}
.activity-row:last-child{border-bottom:0}
.activity-dot{width:8px;height:8px;border-radius:50%;background:#48dfc8;box-shadow:0 0 12px #48dfc8;flex:none}
.activity-main{min-width:0;flex:1}
.activity-main strong{font-size:10px;display:block;color:#d9e8f5}
.activity-main small{font-size:9px;color:#8299ad;display:block;margin-top:4px}
.empty-state{text-align:center;padding:32px 15px;color:#8399ac;font-size:11px}
.empty-state strong{color:#e1edf7}
.empty-icon{font-size:26px;color:#56d9cc;margin-bottom:10px}
.module-toolbar{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
.search-input{max-width:260px}
.table-wrap{overflow-x:auto}
.data-table{width:100%;border-collapse:collapse;min-width:650px}
.data-table th{text-align:left;background:#172b41;color:#829caf;font-size:9px;letter-spacing:.7px;text-transform:uppercase;padding:14px 16px;font-weight:800}
.data-table td{padding:14px 16px;border-top:1px solid #ffffff0c;font-size:10px;color:#a7bbcd;vertical-align:middle}
.data-table td strong{color:#eaf4fc;font-size:11px}
.data-table tr:hover td{background:#ffffff06}
.status{display:inline-flex;padding:5px 9px;border-radius:30px;background:#24364a;color:#a8bbcc;font-size:9px;font-weight:800;white-space:nowrap;border:1px solid #ffffff0a}
.status.paid,.status.completed,.status.accepted,.status.converted{background:#10463e;color:#78e4bc}
.status.overdue,.status.declined,.status.cancelled,.status.closed{background:#482831;color:#ffabb3}
.status.in-progress,.status.scheduled,.status.contacted,.status.sent{background:#1e3655;color:#a5caff}
.status.new,.status.pending,.status.draft{background:#453a26;color:#f3d18a}
.row-actions{display:flex;gap:6px}
.icon-btn{border:1px solid #ffffff19;background:#1a2c41;border-radius:8px;width:30px;height:30px;color:#a7bfd0;font-size:12px}
.icon-btn:hover{border-color:#2bc9bb;color:#69e4d4}
.icon-btn.delete:hover{border-color:#bd5666;color:#ff9ea9}
.modal-backdrop{position:fixed;inset:0;background:#020813c9;backdrop-filter:blur(8px);display:grid;place-items:center;padding:20px;z-index:30}
.modal{width:min(540px,100%);max-height:90vh;overflow:auto;background:linear-gradient(145deg,#172b42,#0c192a);border:1px solid #ffffff20;border-radius:18px;box-shadow:0 25px 90px #0009}
.modal-header{display:flex;justify-content:space-between;align-items:center;padding:20px 22px;border-bottom:1px solid #ffffff13}
.modal-header h2{font:800 16px Manrope;margin:0;color:#fff}
.modal-body{padding:10px 22px 22px}
.modal-footer{display:flex;justify-content:flex-end;gap:9px;padding-top:14px}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 13px}
.full-field{grid-column:1/-1}

/* AI */
.ai-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ai-card{background:linear-gradient(145deg,#172b42,#101e31);border:1px solid #ffffff13;border-radius:15px;padding:20px}
.ai-card h3{font:800 14px Manrope;margin:0 0 7px;color:#f0f7ff}
.ai-card p{font-size:10px;color:#8da4b9;line-height:1.8}
.ai-output{white-space:pre-wrap;background:#0b1929;border:1px solid #ffffff14;padding:15px;border-radius:10px;color:#c4d7e7;font-size:11px;line-height:1.8;min-height:120px;margin-top:12px}
.ai-prompts{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}
.prompt-chip{border:1px solid #ffffff20;background:#192d43;color:#a9c0d1;border-radius:30px;padding:8px 11px;font-size:9px}
.prompt-chip:hover{border-color:#39cabb;color:#75e6d9}
.mobile-menu{display:none}
.mobile-nav{display:none}
.loading-screen{min-height:100vh;display:grid;place-items:center;color:#68dfd1;background:#07111f;font:700 13px Manrope}
.loading-mark{width:45px;height:45px;border:3px solid #183d4a;border-top-color:#52e0d0;border-radius:50%;animation:spin .8s linear infinite;margin:auto auto 15px}
@keyframes spin{to{transform:rotate(360deg)}}
.founder-credit{border-top:1px solid #ffffff13;padding:16px 10px 0;margin-top:15px}
.founder-credit span{display:block;font-size:8px;letter-spacing:1.5px;color:#7894a9;font-weight:800}
.founder-credit small{display:block;color:#9aabba;font-size:9px;margin-top:9px}
.founder-credit strong{display:block;color:#e4edf3;font-size:10px;margin-top:3px}

/* RESPONSIVE */
@media(max-width:1050px){
 .sidebar{width:220px}.main-area{margin-left:220px}
 .stats-grid{grid-template-columns:repeat(2,1fr)}
 .overview-grid{grid-template-columns:1fr}
 .hero-inner{gap:10px}
 .hero h1{font-size:55px}
}
@media(max-width:760px){
 .page-width{width:min(100% - 32px,600px)}
 .public-nav{height:72px}
 .public-nav .brand{font-size:18px}
 .hero-inner{grid-template-columns:1fr;padding-top:60px;padding-bottom:55px}
 .hero h1{font-size:47px;letter-spacing:-2.5px}
 .hero-visual{max-width:390px;margin:20px auto 0;width:100%;min-height:350px}
 .globe-art{width:330px}
 .section{padding:60px 0}
 .feature-grid{grid-template-columns:1fr 1fr}
 .sidebar{display:none}
 .main-area{margin-left:0}
 .topbar{height:65px;padding:0 16px}
 .content{padding:22px 16px 95px}
 .topbar-date{display:none}
 .mobile-menu{display:inline-flex}
 .mobile-nav{display:flex;position:fixed;bottom:0;left:0;right:0;background:#101f33f5;backdrop-filter:blur(15px);border-top:1px solid #ffffff16;z-index:15;padding:8px 4px calc(8px + env(safe-area-inset-bottom));justify-content:space-around;box-shadow:0 -8px 30px #0005}
 .mobile-nav button{background:none;border:0;color:#9eb0bf;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:8px;min-width:0;flex:1}
 .mobile-nav button span:first-child{font-size:18px}
 .mobile-nav button.active{color:#54e5d2}
 .ai-grid{grid-template-columns:1fr}
 .founder-credit{display:none}
}
@media(max-width:480px){
 .feature-grid{grid-template-columns:1fr}
 .hero h1{font-size:40px}
 .hero-copy{font-size:13px}
 .stats-grid{gap:9px}
 .stat-card{padding:14px}
 .stat-value{font-size:23px}
 .page-heading h1{font-size:22px}
 .form-grid{grid-template-columns:1fr}
 .full-field{grid-column:auto}
 .auth-card{padding:25px}
 .public-cta{padding:32px 20px}
 .public-cta h2{font-size:25px}
 .globe-art{width:280px}
 .hero-visual{min-height:300px}
}
`;

function GlobeLogo() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="14" stroke="#75f0df" strokeWidth="1.7"/>
      <ellipse cx="20" cy="20" rx="6.5" ry="14" stroke="#75f0df" strokeWidth="1.3"/>
      <path d="M6.5 20h27M9.5 12.5h21M9.5 27.5h21" stroke="#75f0df" strokeWidth="1.2"/>
      <path d="m24 5 3 3-3 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark"><GlobeLogo/></div>
      <div>FIXORA<small>TECHNOLOGIES</small></div>
    </div>
  );
}

function GlobeArtwork() {
  return (
    <div className="globe-art">
      <div className="globe-grid"/>
      <div className="orbit"/>
      <div className="orbit two"/>
      <div className="globe-core"><GlobeLogo/></div>
      <div className="orbit-dot"/>
      <div className="globe-caption">
        <strong>One world. One workspace.</strong>
        <small>BUILT FOR BUSINESSES</small>
      </div>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="preview-window">
      <div className="preview-top">
        <i className="dot"/><i className="dot"/><i className="dot"/>
        <span style={{marginLeft:10,color:"#849caf",fontSize:9}}>FIXORA / OVERVIEW</span>
      </div>
      <div className="preview-body">
        <div className="preview-title">Business overview</div>
        <div className="preview-sub">Your operations, organised in one place.</div>
        <div className="preview-stats">
          <div className="preview-stat"><small>Customers</small><strong>128</strong></div>
          <div className="preview-stat"><small>Active jobs</small><strong>24</strong></div>
          <div className="preview-stat"><small>Open quotes</small><strong>18</strong></div>
          <div className="preview-stat"><small>Invoices</small><strong>36</strong></div>
        </div>
        <div className="preview-chart">
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <strong style={{fontSize:10}}>Business activity</strong>
            <span className="preview-label">DEMO PREVIEW</span>
          </div>
          <div className="chart-bars">
            {[35,55,44,72,60,88,67,96,76,100,80,92].map((h,i)=>
              <i key={i} style={{height:`${h}%`,opacity:.55+i*.035}}/>
            )}
          </div>
        </div>
        <div className="preview-label" style={{marginTop:10}}>Illustrative sample data — not live business metrics.</div>
      </div>
    </div>
  );
}

function Landing({onLogin,onSignup}) {
  const features = [
    ["♙","Customer management","Keep customer relationships and contact details organised."],
    ["✉","Enquiry management","Capture enquiries and follow every opportunity."],
    ["▣","Job management","Organise schedules, services and job progress."],
    ["▤","Quotes & estimates","Prepare quotations and manage their status."],
    ["▧","Invoice tracking","Manage invoice records, due dates and payments."],
    ["✧","AI assistance","Create structured drafts for everyday business tasks."]
  ];

  return (
    <div className="app glow-bg">
      <style>{styles}</style>
      <header className="page-width public-nav">
        <Logo/>
        <div className="nav-actions">
          <button className="btn btn-light" onClick={onLogin}>Sign in</button>
          <button className="btn btn-primary" onClick={onSignup}>Get started ↗</button>
        </div>
      </header>

      <section className="hero">
        <div className="page-width hero-inner">
          <div>
            <div className="hero-pill"><i/> BUSINESS MANAGEMENT PLATFORM</div>
            <h1>One platform.<br/><span>A world of possibilities.</span></h1>
            <p className="hero-copy">
              Your business deserves a better way to work.
              Bring customers, enquiries, jobs, quotes and invoices together
              in one powerful, beautifully organised workspace.
            </p>
            <div className="hero-buttons">
              <button className="btn btn-primary" onClick={onSignup}>Create your workspace ↗</button>
              <button className="btn btn-outline" onClick={onLogin}>Explore your workspace</button>
            </div>
            <div className="hero-note">BUILT FOR BUSINESSES. READY FOR THE WORLD.</div>
          </div>
          <div className="hero-visual"><GlobeArtwork/></div>
        </div>
      </section>

      <section className="section">
        <div className="page-width">
          <div className="section-heading">
            <div className="eyebrow">THE FIXORA EXPERIENCE</div>
            <h2>Everything connected.<br/>Everything in its place.</h2>
            <p>One consistent workspace designed to bring clarity to everyday business operations.</p>
          </div>
          <div className="feature-grid">
            {features.map(([icon,title,description])=>(
              <div className="feature-card" key={title}>
                <div className="feature-icon">{icon}</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{paddingTop:0}}>
        <div className="page-width">
          <div className="public-cta">
            <div className="eyebrow" style={{justifyContent:"center"}}>YOUR NEXT CHAPTER STARTS HERE</div>
            <h2>Make room for better business.</h2>
            <p>Bring your work together. Find your clarity. Move forward with FIXORA.</p>
            <button className="btn btn-primary" onClick={onSignup}>Get started today ↗</button>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="page-width footer-inner">
          <span>© {new Date().getFullYear()} FIXORA Technologies. All rights reserved.</span>
          <span>Built for businesses. Ready for the world.</span>
        </div>
      </footer>
    </div>
  );
}

function Auth({mode,setMode,onBack,onAuthenticated}) {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [name,setName]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");setNotice("");setBusy(true);
    try {
      if(mode==="signup") {
        const {data,error:authError}=await supabase.auth.signUp({
          email:email.trim(),password,
          options:{data:{full_name:name.trim()}}
        });
        if(authError) throw authError;
        if(data.session) onAuthenticated(data.session.user);
        else {
          setNotice("Account created. Check your email if confirmation is required, then log in.");
          setMode("login");
        }
      } else {
        const {data,error:authError}=await supabase.auth.signInWithPassword({
          email:email.trim(),password
        });
        if(authError) throw authError;
        onAuthenticated(data.user);
      }
    } catch(err) {
      setError(err.message||"Something went wrong. Please try again.");
    } finally {setBusy(false);}
  }

  return (
    <div className="auth-page">
      <style>{styles}</style>
      <div className="auth-card">
        <button className="text-button" onClick={onBack}>← Back to website</button>
        <div style={{marginTop:24}}><Logo/></div>
        <h1>{mode==="signup"?"Create your account":"Welcome back."}</h1>
        <p className="muted">{mode==="signup"?"Create your FIXORA workspace and bring your business operations together.":"Your workspace is waiting. Sign in to continue."}</p>
        {error&&<div className="auth-error">{error}</div>}
        {notice&&<div className="alert">{notice}</div>}
        <form onSubmit={submit}>
          {mode==="signup"&&<div className="form-field">
            <label>Full name</label>
            <input value={name} onChange={e=>setName(e.target.value)} required placeholder="Your full name" autoComplete="name"/>
          </div>}
          <div className="form-field">
            <label>Email address</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email"/>
          </div>
          <div className="form-field">
            <label>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} placeholder="At least 6 characters" autoComplete={mode==="signup"?"new-password":"current-password"}/>
          </div>
          <button className="btn btn-primary auth-submit" disabled={busy}>
            {busy?"Please wait...":mode==="signup"?"Create account ↗":"Sign in ↗"}
          </button>
        </form>
        <div className="auth-switch">
          {mode==="signup"?"Already have an account? ":"New to FIXORA? "}
          <button className="text-button" onClick={()=>{setError("");setNotice("");setMode(mode==="signup"?"login":"signup");}}>
            {mode==="signup"?"Sign in":"Create an account"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* DATABASE */
function useSupabaseTable(table,user) {
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  async function refresh() {
    if(!user?.id){setRows([]);setLoading(false);return;}
    setLoading(true);setError("");
    const {data,error:fetchError}=await supabase.from(table)
      .select("*").eq("user_id",user.id)
      .order("created_at",{ascending:false});
    if(fetchError)setError(fetchError.message);
    else setRows(data||[]);
    setLoading(false);
  }

  useEffect(()=>{refresh();},[table,user?.id]);

  async function save(values,editingId) {
    setError("");
    let result;
    if(editingId) {
      result=await supabase.from(table).update(values)
        .eq("id",editingId).eq("user_id",user.id).select().single();
    } else {
      result=await supabase.from(table)
        .insert({...values,user_id:user.id}).select().single();
    }
    if(result.error){setError(result.error.message);throw result.error;}
    await refresh();
    return result.data;
  }

  async function remove(id) {
    setError("");
    const {error:deleteError}=await supabase.from(table)
      .delete().eq("id",id).eq("user_id",user.id);
    if(deleteError){setError(deleteError.message);throw deleteError;}
    await refresh();
  }

  return {rows,loading,error,refresh,save,remove};
}

function Status({value}) {
  if(!value)return <span className="status">Not set</span>;
  const normalized=String(value).toLowerCase().replace(/\s+/g,"-");
  return <span className={`status ${normalized}`}>{value}</span>;
}

function Modal({title,onClose,children}) {
  useEffect(()=>{
    function handleKey(e){if(e.key==="Escape")onClose();}
    window.addEventListener("keydown",handleKey);
    return ()=>window.removeEventListener("keydown",handleKey);
  },[onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function RecordForm({config,initial,onSave,onCancel,saving}) {
  const [values,setValues]=useState(()=>{
    const start={};
    config.fields.forEach(field=>{
      start[field.name]=initial?.[field.name]??(field.type==="select"?field.options[0]:"");
    });
    return start;
  });

  function update(name,value){setValues(old=>({...old,[name]:value}));}
  async function submit(e){e.preventDefault();await onSave(values);}

  return (
    <form onSubmit={submit}>
      <div className="modal-body">
        <div className="form-grid">
          {config.fields.map(field=>(
            <div className={`form-field ${field.type==="textarea"?"full-field":""}`} key={field.name}>
              <label>{field.label}{field.required?" *":""}</label>
              {field.type==="textarea"?(
                <textarea value={values[field.name]} onChange={e=>update(field.name,e.target.value)} placeholder={`Enter ${field.label.toLowerCase()}`}/>
              ):field.type==="select"?(
                <select value={values[field.name]} onChange={e=>update(field.name,e.target.value)}>
                  {field.options.map(option=><option key={option} value={option}>{option}</option>)}
                </select>
              ):(
                <input type={field.type||"text"} value={values[field.name]}
                  onChange={e=>update(field.name,e.target.value)}
                  required={field.required} min={field.type==="number"?"0":undefined}
                  step={field.type==="number"?"0.01":undefined}
                  placeholder={`Enter ${field.label.toLowerCase()}`}/>
              )}
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving?"Saving...":initial?"Save changes":`Create ${config.singular.toLowerCase()}`}
          </button>
        </div>
      </div>
    </form>
  );
}

function DataModule({moduleId,user}) {
  const config=modules[moduleId];
  const {rows,loading,error,refresh,save,remove}=useSupabaseTable(config.table,user);
  const [search,setSearch]=useState("");
  const [modalOpen,setModalOpen]=useState(false);
  const [editing,setEditing]=useState(null);
  const [saving,setSaving]=useState(false);
  const [actionError,setActionError]=useState("");

  const filtered=useMemo(()=>{
    const term=search.toLowerCase().trim();
    if(!term)return rows;
    return rows.filter(row=>Object.values(row).some(value=>String(value??"").toLowerCase().includes(term)));
  },[rows,search]);

  function openCreate(){setEditing(null);setActionError("");setModalOpen(true);}
  function openEdit(row){setEditing(row);setActionError("");setModalOpen(true);}

  async function handleSave(values) {
    setSaving(true);setActionError("");
    try {await save(values,editing?.id);setModalOpen(false);setEditing(null);}
    catch(err){setActionError(err.message||"Could not save this record.");}
    finally{setSaving(false);}
  }

  async function handleDelete(row) {
    const label=row.name||row.customer_name||row.title||row.invoice_number||"this record";
    if(!window.confirm(`Delete ${label}? This action cannot be undone.`))return;
    setActionError("");
    try{await remove(row.id);}
    catch(err){setActionError(err.message||"Could not delete this record.");}
  }

  function cellValue(field,row) {
    const value=row[field.name];
    if(value===null||value===undefined||value==="")return "—";
    if(field.name==="amount")return `£${Number(value).toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
    return String(value);
  }

  return (
    <>
      <div className="page-heading">
        <div><h1>{config.title}</h1><p>{config.description}</p></div>
        <button className="btn btn-primary" onClick={openCreate}>＋ Add {config.singular}</button>
      </div>
      <div className="panel">
        <div className="panel-header">
          <div><h3>All {config.title.toLowerCase()}</h3><p>{rows.length} records in your workspace</p></div>
          <div className="module-toolbar">
            <input className="search-input" value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${config.title.toLowerCase()}...`}/>
            <button className="btn btn-light" onClick={refresh} disabled={loading}>↻ Refresh</button>
          </div>
        </div>
        {(error||actionError)&&<div className="error-text" style={{margin:15}}>{actionError||error}</div>}
        {loading?(
          <div className="empty-state">Loading your records...</div>
        ):filtered.length===0?(
          <div className="empty-state">
            <div className="empty-icon">{config.icon}</div>
            <strong>{search?"No matching records":`No ${config.title.toLowerCase()} yet`}</strong>
            <p>{search?"Try another search term.":`Add your first ${config.singular.toLowerCase()} to get started.`}</p>
            {!search&&<button className="btn btn-primary" onClick={openCreate}>＋ Add {config.singular}</button>}
          </div>
        ):(
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr>{config.fields.map(field=><th key={field.name}>{field.label}</th>)}<th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(row=>(
                  <tr key={row.id}>
                    {config.fields.map(field=>(
                      <td key={field.name}>
                        {field.name==="status"?<Status value={row[field.name]}/>:field.name==="amount"?<strong>{cellValue(field,row)}</strong>:cellValue(field,row)}
                      </td>
                    ))}
                    <td><div className="row-actions">
                      <button className="icon-btn" title="Edit" onClick={()=>openEdit(row)}>✎</button>
                      <button className="icon-btn delete" title="Delete" onClick={()=>handleDelete(row)}>⌫</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modalOpen&&(
        <Modal title={`${editing?"Edit":"Add"} ${config.singular}`} onClose={()=>setModalOpen(false)}>
          {actionError&&<div className="error-text" style={{margin:"15px 22px 0"}}>{actionError}</div>}
          <RecordForm config={config} initial={editing} onSave={handleSave}
            onCancel={()=>setModalOpen(false)} saving={saving}/>
        </Modal>
      )}
    </>
  );
}

function StatCard({label,value,icon,foot}) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span className="stat-label">{label}</span><span className="stat-icon">{icon}</span></div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">{foot}</div>
    </div>
  );
}

function Overview({user,setPage}) {
  const [data,setData]=useState({customers:[],enquiries:[],jobs:[],quotes:[],invoices:[]});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    let active=true;
    async function load() {
      setLoading(true);setError("");
      const entries=Object.entries(modules);
      const results=await Promise.all(entries.map(async([key,config])=>{
        const response=await supabase.from(config.table).select("*")
          .eq("user_id",user.id).order("created_at",{ascending:false});
        return [key,response];
      }));
      if(!active)return;
      const next={};const failures=[];
      results.forEach(([key,response])=>{
        next[key]=response.data||[];
        if(response.error)failures.push(response.error.message);
      });
      setData(next);if(failures.length)setError(failures[0]);
      setLoading(false);
    }
    load();
    return ()=>{active=false;};
  },[user.id]);

  const totalRevenue=data.invoices.filter(item=>String(item.status).toLowerCase()==="paid")
    .reduce((sum,item)=>sum+Number(item.amount||0),0);

  const activities=[
    ...data.customers.map(r=>({title:`Customer added: ${r.name}`,date:r.created_at,type:"Customer"})),
    ...data.enquiries.map(r=>({title:`Enquiry received: ${r.customer_name}`,date:r.created_at,type:"Enquiry"})),
    ...data.jobs.map(r=>({title:`Job created: ${r.title}`,date:r.created_at,type:"Job"})),
    ...data.quotes.map(r=>({title:`Quote created for ${r.customer_name}`,date:r.created_at,type:"Quote"})),
    ...data.invoices.map(r=>({title:`Invoice ${r.invoice_number||""} recorded`,date:r.created_at,type:"Invoice"}))
  ].sort((a,b)=>new Date(b.date||0)-new Date(a.date||0)).slice(0,7);

  const firstName=user.user_metadata?.full_name?.split(" ")[0]||user.email?.split("@")[0]||"there";

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow" style={{marginBottom:10}}>YOUR BUSINESS COMMAND CENTRE</div>
          <h1>Welcome back, {firstName}.</h1>
          <p>Your business overview. Everything important, in one place.</p>
        </div>
        <button className="btn btn-light" onClick={()=>window.location.reload()}>↻ Refresh overview</button>
      </div>
      {error&&<div className="error-text">{error}</div>}
      <div className="stats-grid">
        <StatCard label="Total customers" value={loading?"—":data.customers.length} icon="♙" foot="Customers in your workspace"/>
        <StatCard label="Open enquiries" value={loading?"—":data.enquiries.filter(r=>!["closed","converted"].includes(String(r.status||"").toLowerCase())).length} icon="✉" foot="Awaiting follow-up or action"/>
        <StatCard label="Active jobs" value={loading?"—":data.jobs.filter(r=>!["completed","cancelled"].includes(String(r.status||"").toLowerCase())).length} icon="▣" foot="Jobs not yet completed"/>
        <StatCard label="Paid invoices" value={loading?"—":`£${totalRevenue.toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2})}`} icon="£" foot="Recorded as paid in your workspace"/>
      </div>
      <div className="overview-grid">
        <div className="panel">
          <div className="panel-header">
            <div><h3>Recent activity</h3><p>Your latest records across FIXORA</p></div>
            <button className="text-button" onClick={()=>setPage("customers")}>Manage records →</button>
          </div>
          <div className="panel-body">
            {loading?<div className="empty-state">Loading activity...</div>:
              activities.length===0?<div className="empty-state"><div className="empty-icon">⌂</div><strong>Your workspace is ready</strong><p>New activity will appear here as you add records.</p></div>:
              activities.map((item,i)=>(
                <div className="activity-row" key={`${item.type}-${i}`}>
                  <span className="activity-dot"/>
                  <div className="activity-main"><strong>{item.title}</strong><small>{item.date?new Date(item.date).toLocaleString():"Recently added"}</small></div>
                  <span className="status">{item.type}</span>
                </div>
              ))}
          </div>
        </div>
        <div className="panel">
          <div className="panel-header"><div><h3>Quick access</h3><p>Jump into a workspace module</p></div></div>
          <div className="panel-body">
            {navigation.slice(1,6).map(item=>(
              <button key={item.id} className="side-link" onClick={()=>setPage(item.id)}>
                <span className="side-icon">{item.icon}</span>
                <span style={{flex:1}}>{item.label}</span><span>→</span>
              </button>
            ))}
            <div className="alert" style={{marginTop:18}}>
              Your workspace records are linked to your signed-in account and protected by your Supabase security policies.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function AIWorkspace() {
  const [task,setTask]=useState("enquiry");
  const [input,setInput]=useState("");
  const [output,setOutput]=useState("");
  const [copied,setCopied]=useState(false);

  const prompts={
    enquiry:"Write a professional and friendly response to this customer enquiry:",
    quote:"Create a clear quotation message based on these details:",
    invoice:"Write a polite invoice reminder for the following situation:",
    job:"Turn these notes into a clear job summary with action points:",
    marketing:"Write a professional short marketing message for this business:"
  };

  function generate() {
    const content=input.trim();
    if(!content){setOutput("Please enter some details first.");return;}
    const templates={
      enquiry:`Subject: Thank you for your enquiry\n\nHello,\n\nThank you for getting in touch with us. We appreciate your interest and would be happy to help.\n\nRegarding your enquiry:\n${content}\n\nWe will review the details and get back to you with the next steps as soon as possible.\n\nKind regards,\nYour Business Team`,
      quote:`QUOTATION MESSAGE\n\nHello,\n\nThank you for considering our services. Based on the details provided:\n\n${content}\n\nPlease review the proposed details and let us know if you would like any changes.\n\nKind regards,\nYour Business Team`,
      invoice:`Subject: Friendly invoice reminder\n\nHello,\n\nWe hope you are well. This is a friendly reminder regarding:\n\n${content}\n\nIf payment has already been made, please disregard this message.\n\nThank you,\nAccounts Team`,
      job:`JOB SUMMARY\n\n${content}\n\nACTION POINTS\n• Confirm customer requirements.\n• Check resources and scheduling.\n• Agree next steps with the customer.\n• Update job status as work progresses.\n\nPlease review before confirming the job plan.`,
      marketing:`BUSINESS MESSAGE\n\n${content}\n\nLooking for a reliable team to help with your next project? Get in touch to discuss your requirements. We would be pleased to understand what you need and explain how we can help.`
    };
    setOutput(templates[task]);setCopied(false);
  }

  async function copyOutput() {
    try{await navigator.clipboard.writeText(output);setCopied(true);}
    catch{setCopied(false);}
  }

  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow" style={{marginBottom:10}}>SMART WORKSPACE TOOLS</div><h1>AI Assistant</h1><p>Practical writing helpers for everyday business communication.</p></div>
        <span className="status">Built-in templates</span>
      </div>
      <div className="alert" style={{marginBottom:17}}>
        This version uses built-in writing templates. It is not connected to a live AI model or external AI service. Review and approve all generated content before sending.
      </div>
      <div className="ai-grid">
        <div className="ai-card">
          <div className="feature-icon">✧</div>
          <h3>Business writing assistant</h3>
          <p>Choose a task and add your notes. FIXORA will prepare a structured draft for review.</p>
          <div className="form-field">
            <label>What would you like help with?</label>
            <select value={task} onChange={e=>{setTask(e.target.value);setOutput("");}}>
              <option value="enquiry">Customer enquiry response</option>
              <option value="quote">Quotation message</option>
              <option value="invoice">Invoice reminder</option>
              <option value="job">Job summary</option>
              <option value="marketing">Marketing message</option>
            </select>
          </div>
          <div className="form-field">
            <label>Your notes or details</label>
            <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder={prompts[task]} style={{minHeight:150}}/>
          </div>
          <button className="btn btn-primary" onClick={generate}>✧ Generate draft</button>
        </div>
        <div className="ai-card">
          <h3>Your draft</h3>
          <p>Review the draft, make changes and copy when ready.</p>
          <div className="ai-output">{output||"Your generated draft will appear here."}</div>
          <div style={{display:"flex",justifyContent:"flex-end",marginTop:12}}>
            <button className="btn btn-light" onClick={copyOutput} disabled={!output||output.startsWith("Please enter")}>{copied?"Copied ✓":"Copy draft"}</button>
          </div>
        </div>
      </div>
      <div className="panel" style={{marginTop:17}}>
        <div className="panel-header"><div><h3>Writing ideas</h3><p>Choose a starting point for your next draft.</p></div></div>
        <div className="panel-body">
          <div className="ai-prompts">
            {[["enquiry","Reply to an enquiry"],["quote","Prepare a quote message"],["invoice","Remind about an invoice"],["job","Summarise a job"],["marketing","Write marketing copy"]].map(([value,label])=>(
              <button key={value} className="prompt-chip" onClick={()=>{setTask(value);setOutput("");}}>{label}</button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function Dashboard({user,onLogout}) {
  const [page,setPage]=useState("overview");
  const [mobileOpen,setMobileOpen]=useState(false);
  const current=navigation.find(item=>item.id===page)||navigation[0];

  function go(id){setPage(id);setMobileOpen(false);}

  function renderPage() {
    if(page==="overview")return <Overview user={user} setPage={go}/>;
    if(page==="ai")return <AIWorkspace/>;
    if(modules[page])return <DataModule key={page} moduleId={page} user={user}/>;
    return <Overview user={user} setPage={go}/>;
  }

  return (
    <div className="dashboard-shell">
      <style>{styles}</style>
      <aside className="sidebar">
        <Logo/>
        <div className="sidebar-label">YOUR WORKSPACE</div>
        {navigation.map(item=>(
          <button key={item.id} className={`side-link ${page===item.id?"active":""}`} onClick={()=>go(item.id)}>
            <span className="side-icon">{item.icon}</span>{item.label}
          </button>
        ))}
        <div className="sidebar-bottom">
          <button className="side-link" onClick={onLogout}><span className="side-icon">↪</span>Sign out</button>
          <div className="user-mini">
            <div className="avatar">{(user.user_metadata?.full_name||user.email||"U").charAt(0).toUpperCase()}</div>
            <div style={{minWidth:0}}>
              <strong>{user.user_metadata?.full_name||"FIXORA User"}</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <div className="founder-credit">
            <span>FIXORA TECHNOLOGIES</span>
            <small>Founder</small>
            <strong>Ahmad Jafar</strong>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <button className="mobile-menu btn btn-light" onClick={()=>setMobileOpen(!mobileOpen)} style={{marginRight:9,padding:"7px 10px"}}>☰</button>
            {current.label}
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</span>
            <div className="avatar">{(user.user_metadata?.full_name||user.email||"U").charAt(0).toUpperCase()}</div>
          </div>
        </header>
        {mobileOpen&&(
          <div style={{background:"#101f33",padding:12,display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
            {navigation.map(item=>(
              <button key={item.id} className={`side-link ${page===item.id?"active":""}`} onClick={()=>go(item.id)}>
                <span className="side-icon">{item.icon}</span>{item.label}
              </button>
            ))}
            <button className="side-link" onClick={onLogout}>↪ Sign out</button>
          </div>
        )}
        <div className="content">{renderPage()}</div>
      </main>
      <nav className="mobile-nav">
        {navigation.slice(0,5).map(item=>(
          <button key={item.id} className={page===item.id?"active":""} onClick={()=>go(item.id)}>
            <span>{item.icon}</span><span>{item.label}</span>
          </button>
        ))}
        <button className={page==="ai"?"active":""} onClick={()=>go("ai")}><span>✧</span><span>AI</span></button>
      </nav>
    </div>
  );
}

export default function App() {
  const [user,setUser]=useState(null);
  const [checking,setChecking]=useState(true);
  const [screen,setScreen]=useState("home");
  const [authMode,setAuthMode]=useState("login");

  useEffect(()=>{
    let mounted=true;
    supabase.auth.getSession().then(({data,error})=>{
      if(!mounted)return;
      if(error)console.error("Session check:",error.message);
      setUser(data.session?.user||null);
      setChecking(false);
    });
    const {data:listener}=supabase.auth.onAuthStateChange((_event,session)=>{
      if(mounted)setUser(session?.user||null);
    });
    return ()=>{
      mounted=false;
      listener.subscription.unsubscribe();
    };
  },[]);

  async function logout() {
    const {error}=await supabase.auth.signOut();
    if(error){alert(error.message);return;}
    setUser(null);setScreen("home");
  }

  if(checking)return (
    <div className="loading-screen">
      <style>{styles}</style>
      <div style={{textAlign:"center"}}>
        <div className="loading-mark"/>Loading FIXORA...
      </div>
    </div>
  );

  if(user)return <Dashboard user={user} onLogout={logout}/>;

  if(screen==="auth")return (
    <Auth mode={authMode} setMode={setAuthMode}
      onBack={()=>setScreen("home")} onAuthenticated={setUser}/>
  );

  return (
    <Landing
      onLogin={()=>{setAuthMode("login");setScreen("auth");}}
      onSignup={()=>{setAuthMode("signup");setScreen("auth");}}
    />
  );
}