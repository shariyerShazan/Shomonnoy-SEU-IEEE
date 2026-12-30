"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Language } from "@/domain/types";

const BENGALI_TRANSLATIONS: Record<string, string> = {
  "Main navigation": "প্রধান নেভিগেশন",
  "Live Map": "লাইভ মানচিত্র",
  Workspace: "কর্মক্ষেত্র",
  Docs: "নথিপত্র",
  "Dark mode": "ডার্ক মোড",
  "Light mode": "লাইট মোড",
  Language: "ভাষা",
  English: "English",
  "বাংলা": "বাংলা",
  Logout: "লগ আউট",
  "Demo Login": "ডেমো লগইন",
  Admin: "অ্যাডমিন",
  "Partner Org": "অংশীদার সংস্থা",
  "Field Coord": "মাঠ সমন্বয়কারী",
  Observer: "পর্যবেক্ষক",
  "Bangladesh coordination hub": "বাংলাদেশ সমন্বয় কেন্দ্র",
  "Synthetic demonstration data": "নমুনা প্রদর্শনী তথ্য",
  "All district relief numbers, organizations, and demo accounts are 100% synthetic demonstration data.":
    "জেলার ত্রাণসংক্রান্ত সব সংখ্যা, সংস্থা এবং ডেমো অ্যাকাউন্ট সম্পূর্ণ কাল্পনিক প্রদর্শনী তথ্য।",
  "Documentation (/docs)": "নথিপত্র (/docs)",
  "API Health": "এপিআই অবস্থা",
  "Open Data CSV": "উন্মুক্ত ডেটা CSV",
  "Overall Coverage": "সামগ্রিক সহায়তা কভারেজ",
  "Active Missions": "চলমান কার্যক্রম",
  "Organizations": "সংস্থা",
  "Find Aid by District": "জেলা অনুযায়ী সহায়তা খুঁজুন",
  "All districts": "সব জেলা",
  "Filter by crisis": "দুর্যোগ অনুযায়ী বাছাই",
  "All crisis types": "সব দুর্যোগের ধরন",
  "Flood Relief": "বন্যা সহায়তা",
  "Winter Cold Wave": "শীতকালীন সহায়তা",
  "Medical & Health Camp": "চিকিৎসা ও স্বাস্থ্যসেবা ক্যাম্প",
  "Shelter & WASH": "আশ্রয় ও পানি-স্যানিটেশন",
  "Education Recovery": "শিক্ষা পুনরুদ্ধার",
  "Critical gap": "জরুরি ঘাটতি",
  Underserved: "অপর্যাপ্ত সহায়তা",
  Balanced: "ভারসাম্যপূর্ণ",
  Overserved: "প্রয়োজনের তুলনায় বেশি সহায়তা",
  "Search zones...": "এলাকা খুঁজুন...",
  "No zones match your filters.": "আপনার বাছাইয়ের সঙ্গে মেলে এমন এলাকা নেই।",
  "Select a zone to view details": "বিস্তারিত দেখতে একটি এলাকা বেছে নিন",
  "Sign in to Shomonnoy": "Shomonnoy-এ সাইন ইন করুন",
  "Email Address": "ইমেইল ঠিকানা",
  Password: "পাসওয়ার্ড",
  "Sign In": "সাইন ইন",
  "Signing in...": "সাইন ইন হচ্ছে...",
  "Pre-Created Judge Demo Accounts (Instant Access)": "আগে থেকে তৈরি ডেমো অ্যাকাউন্ট (তাৎক্ষণিক প্রবেশ)",
  "No sign-up or email verification required. Click any role to sign in immediately and verify role-specific permissions.":
    "নিবন্ধন বা ইমেইল যাচাইয়ের প্রয়োজন নেই। নির্দিষ্ট অনুমতি দেখতে যেকোনো ভূমিকা বেছে সাইন ইন করুন।",
  "Login as Role": "এই ভূমিকায় লগইন",
  "Network error while signing in.": "সাইন ইন করতে নেটওয়ার্ক সমস্যা হয়েছে।",
  "Role-Based Access Control (RBAC)": "ভূমিকা-ভিত্তিক প্রবেশাধিকার নিয়ন্ত্রণ (RBAC)",
  "Multi-Org Relief & Civic Coordination": "বহু-সংস্থার ত্রাণ ও নাগরিক সমন্বয়",
  "Relief coordination": "ত্রাণ সমন্বয়",
  dashboard: "ড্যাশবোর্ড",
  "Switch to light mode": "লাইট মোড চালু করুন",
  "Switch to dark mode": "ডার্ক মোড চালু করুন",
  "Toggle navigation menu": "নেভিগেশন মেনু খুলুন বা বন্ধ করুন",
  "Signed in as": "সাইন ইন করেছেন",
  "Available Resources": "উপলব্ধ সম্পদ",
  "coverage). Use the simulator below or Workspace to redirect surplus aid to nearby underserved zones.":
    "কভারেজ)। উদ্বৃত্ত সহায়তা কাছের কম-সেবাপ্রাপ্ত এলাকায় পাঠাতে সিমুলেটর বা কর্মক্ষেত্র ব্যবহার করুন।",
  "Duplication Risk": "পুনরাবৃত্তির ঝুঁকি",
  "HIGH": "উচ্চ",
  "MODERATE": "মাঝারি",
  "NONE": "নেই",
  "missions are clustered here": "টি কার্যক্রম এখানে কেন্দ্রীভূত",
  "Delivered": "সরবরাহ হয়েছে",
  "away": "দূরে",
  "pending": "অপেক্ষমাণ",
  "Cache:": "ক্যাশ:",
  "for": "জন্য",
  "Email": "ইমেইল",
  "Pass": "পাসওয়ার্ড",
  "Use any pre-created judge demo credential below or enter credentials directly.":
    "নিচের আগে থেকে তৈরি ডেমো প্রবেশতথ্য ব্যবহার করুন অথবা সরাসরি আপনার তথ্য দিন।",
  "Complete technical overview, pre-created RBAC demo credentials, local setup & automated test instructions, REST API specification, mandatory third-party/AI disclosures, synthetic data labeling, and known limitations.":
    "প্রযুক্তিগত পরিচিতি, ডেমো প্রবেশতথ্য, সেটআপ ও পরীক্ষার নির্দেশনা, REST API, তৃতীয়-পক্ষ/AI বিবরণ, কৃত্রিম ডেটা এবং সীমাবদ্ধতা সম্পর্কে জানুন।",
  "OpenAPI 3.0 JSON": "OpenAPI 3.0 JSON",
  "2. Role-Based Demo Credentials (All Roles Ready Immediately)": "২. ভূমিকা অনুযায়ী ডেমো প্রবেশতথ্য",
  "3. System Architecture, Setup & Repeatable Tests": "৩. সিস্টেম নকশা, সেটআপ ও পুনরাবৃত্তিযোগ্য পরীক্ষা",
  "4. REST API Reference": "৪. REST API নির্দেশিকা",
  "5. Third-Party Libraries, Generative AI & Synthetic Data Disclosures": "৫. তৃতীয়-পক্ষ লাইব্রেরি, জেনারেটিভ AI ও কৃত্রিম ডেটা বিবরণ",
  "6. Known Limitations & Roadmap": "৬. পরিচিত সীমাবদ্ধতা ও ভবিষ্যৎ পরিকল্পনা",
  "Role": "ভূমিকা",
  "What Evaluators Can Test": "যে সুবিধাগুলো পরীক্ষা করা যাবে",
  "Method": "পদ্ধতি",
  "Endpoint": "এন্ডপয়েন্ট",
  "Access / Role": "প্রবেশাধিকার / ভূমিকা",
  "Description": "বিবরণ",
  "Clean Layered Architecture": "স্তরভিত্তিক সফটওয়্যার নকশা",
  "Security Safeguards": "নিরাপত্তা ব্যবস্থা",
  "Third-Party Open-Source Libraries & Infra": "তৃতীয়-পক্ষের ওপেন-সোর্স লাইব্রেরি ও অবকাঠামো",
  "Generative AI Tool Disclosure": "জেনারেটিভ AI ব্যবহারের বিবরণ",
  "Explicit Synthetic / Simulated Data Label (Section 3.4 & 5.1)": "কৃত্রিম / অনুকরণ করা ডেটার স্পষ্ট ঘোষণা",
  "100% synthetic demonstration data": "১০০% কৃত্রিম প্রদর্শনী তথ্য",
  "All 12 Bangladesh district relief scenarios, affected household estimates, 6 demo organizations, 15 missions, 7 shareable resource inventories, 5 pre-created user accounts, and synthetic phone numbers (":
    "বাংলাদেশের ১২টি জেলার ত্রাণ পরিস্থিতি, ক্ষতিগ্রস্ত পরিবারের হিসাব, ৬টি ডেমো সংস্থা, ১৫টি কার্যক্রম, ৭টি সম্পদের তালিকা, ৫টি ডেমো অ্যাকাউন্ট এবং কৃত্রিম ফোন নম্বর (",
  ") are": ") হলো",
  "authored for safe evaluation. No real personal data (NIDs, real phone numbers, or real beneficiary identities) is used. All coordination algorithms, database mutations, RBAC guards, and CSV/JSON exports are fully real and live.":
    "নিরাপদ মূল্যায়নের জন্য তৈরি। কোনো বাস্তব ব্যক্তিগত তথ্য (জাতীয় পরিচয়পত্র, ফোন নম্বর বা উপকারভোগীর পরিচয়) ব্যবহৃত হয়নি। সমন্বয় অ্যালগরিদম, ডেটাবেস পরিবর্তন, RBAC নিরাপত্তা এবং CSV/JSON রপ্তানি বাস্তব ও কার্যকর।",
  "Real-time geospatial coverage": "রিয়েল-টাইম ভৌগোলিক কভারেজ",
  "Automatically": "স্বয়ংক্রিয়ভাবে",
  "Compatibility matcher +": "সম্পদ সামঞ্জস্য যাচাই +",
  "Field coordinators": "মাঠ সমন্বয়কারীরা",
  "Regional NGOs, university volunteer clubs, corporate CSR teams, local community groups, and underserved disaster-affected households across remote Bangladesh regions (haor wetlands, river chars, coastal islands, and hill tracts).":
    "আঞ্চলিক এনজিও, বিশ্ববিদ্যালয়ের স্বেচ্ছাসেবক দল, কর্পোরেট CSR দল, স্থানীয় সম্প্রদায় এবং বাংলাদেশের দুর্গম অঞ্চলের দুর্যোগে ক্ষতিগ্রস্ত পরিবার।",
  "During floods, winter cold waves, and health emergencies, organizations operate in silos—clustering multiple overlapping distributions along accessible highways (120–135%+ oversupply) while remote unions 20–40 km away remain under 25% covered, and surplus boats, blankets, or volunteers go unshared across organizations.":
    "বন্যা, শৈত্যপ্রবাহ ও স্বাস্থ্য জরুরি অবস্থায় সংস্থাগুলো বিচ্ছিন্নভাবে কাজ করে—সহজে পৌঁছানো সড়কে অতিরিক্ত সহায়তা জমে, আর ২০–৪০ কিমি দূরের এলাকায় ২৫%-এরও কম সহায়তা পৌঁছায়; উদ্বৃত্ত নৌকা, কম্বল বা স্বেচ্ছাসেবকও ভাগ করা হয় না।",
  "Service & Neon PostgreSQL health status + entity counts.": "সেবা ও Neon PostgreSQL-এর অবস্থা এবং রেকর্ডের সংখ্যা।",
  "OpenAPI 3.0.3 JSON specification for all endpoints.": "সব এন্ডপয়েন্টের OpenAPI 3.0.3 JSON বিবরণ।",
  "Live zone coverage summaries, KPIs, missions, resources & partnerships.": "এলাকার লাইভ কভারেজ, KPI, কার্যক্রম, সম্পদ ও অংশীদারিত্ব।",
  "Authenticate with email & password; sets HttpOnly JWT cookie.": "ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ; HttpOnly JWT কুকি সেট করে।",
  "Clear session cookie safely.": "সেশন কুকি নিরাপদে মুছে দেয়।",
  "Returns current signed-in session user or null.": "বর্তমান ব্যবহারকারী বা null ফেরত দেয়।",
  "Pre-flight overlap risk analysis + Haversine redirect suggestions.": "পুনরাবৃত্তির ঝুঁকি বিশ্লেষণ ও Haversine ভিত্তিক পুনর্বণ্টন প্রস্তাব।",
  "Launch a coordinated mission with overlap tagging & audit log.": "পুনরাবৃত্তি চিহ্ন ও অডিট লগসহ সমন্বিত কার্যক্রম শুরু করে।",
  "Redirect an overserved mission to a critical-gap zone.": "অতিরিক্ত সহায়তাপ্রাপ্ত কার্যক্রম জরুরি ঘাটতির এলাকায় পাঠায়।",
  "Match shareable cross-org resources by zone proximity & category.": "এলাকার দূরত্ব ও ধরন অনুযায়ী ভাগযোগ্য সম্পদ খুঁজে দেয়।",
  "Publish surplus assets to the shared partner pool.": "উদ্বৃত্ত সম্পদ অংশীদারদের যৌথ ভান্ডারে প্রকাশ করে।",
  "Request shared resources from another partner organization.": "অন্য অংশীদার সংস্থার কাছে যৌথ সম্পদের অনুরোধ করে।",
  "Approve/decline partnership request (deducts stock atomically).": "অংশীদারিত্বের অনুরোধ অনুমোদন বা প্রত্যাখ্যান করে।",
  "Submit ground-truth need gap or verified delivery check-in.": "মাঠপর্যায়ের প্রয়োজন বা যাচাইকৃত সরবরাহের প্রতিবেদন জমা দেয়।",
  "Verify or revoke partner organization badge.": "অংশীদার সংস্থার যাচাইকরণ অনুমোদন বা প্রত্যাহার করে।",
  "Read immutable governance audit trail.": "পরিবর্তন-অযোগ্য পরিচালনা অডিট লগ পড়ে।",
  "Download Open SDG 17 Impact Ledger (CSV formula-injection safe).": "উন্মুক্ত SDG 17 প্রভাব-তথ্য ডাউনলোড করে।",
  "Explore coverage gaps, track partner activity, and coordinate shared resources across Bangladesh.":
    "বাংলাদেশজুড়ে সহায়তার ঘাটতি দেখুন, অংশীদারদের কার্যক্রম অনুসরণ করুন এবং যৌথ সম্পদ সমন্বয় করুন।",
  "Open workspace": "কর্মক্ষেত্র খুলুন",
  "Export CSV": "CSV রপ্তানি",
  Guide: "নির্দেশিকা",
  "National coverage": "জাতীয় সহায়তা কভারেজ",
  "Critical Gap Zones": "জরুরি ঘাটতির এলাকা",
  "Under 35% need coverage": "প্রয়োজনের ৩৫%-এর কম সহায়তা",
  "Overlap Alert Hubs": "সহায়তার পুনরাবৃত্তি সতর্কতা",
  "Exceeding 110% (redirectable)": "১১০%-এর বেশি (পুনর্বণ্টনযোগ্য)",
  "Active Partnerships": "সক্রিয় অংশীদারিত্ব",
  "Cross-org shared resources": "সংস্থাগুলোর মধ্যে যৌথ সম্পদ",
  "Verified Partners": "যাচাইকৃত অংশীদার",
  "active coordinated missions": "টি সক্রিয় সমন্বিত কার্যক্রম",
  "National Coverage": "জাতীয় সহায়তা কভারেজ",
  "units verified": "একক যাচাইকৃত",
  "Filter by Crisis Sector:": "দুর্যোগের ধরন অনুযায়ী বাছাই:",
  "All Sectors": "সব খাত",
  "Quick Inspect Zones (Ranked by Gap Severity Score)": "ঘাটতির মাত্রা অনুযায়ী এলাকার তালিকা",
  "District": "জেলা",
  "Division": "বিভাগ",
  Access: "প্রবেশযোগ্যতা",
  "Need Coverage": "প্রয়োজনের তুলনায় সহায়তা",
  "Gap Score": "ঘাটতির স্কোর",
  Households: "পরিবার",
  "Active Orgs": "সক্রিয় সংস্থা",
  "Duplication Risk Detected": "সহায়তার পুনরাবৃত্তির ঝুঁকি শনাক্ত হয়েছে",
  "Active Missions in": "সক্রিয় কার্যক্রম:",
  "No active missions yet. Urgent coordination needed!": "এখনো কোনো সক্রিয় কার্যক্রম নেই। জরুরি সমন্বয় প্রয়োজন!",
  "Smart Partner Resource Matches": "অংশীদারদের উপযুক্ত সম্পদ",
  "Request Share →": "সম্পদ চেয়ে অনুরোধ →",
  "Loading resource matches": "সম্পদের মিল খোঁজা হচ্ছে",
  "No shareable resources available.": "ভাগ করার মতো কোনো সম্পদ নেই।",
  "Cross-Organization Partnerships (SDG 17.17)": "সংস্থাগুলোর মধ্যে অংশীদারিত্ব",
  "Manage in Workspace →": "কর্মক্ষেত্রে পরিচালনা →",
  "Latest Ground-Truth Field Reports": "সর্বশেষ মাঠপর্যায়ের প্রতিবেদন",
  "Open JSON Feed →": "JSON ফিড খুলুন →",
  "Match": "মিল",
  "Gap Units": "ঘাটতির একক",
  "Category:": "ধরন:",
  "CRITICAL GAP": "জরুরি ঘাটতি",
  "UNDERSERVED": "অপর্যাপ্ত সহায়তা",
  "BALANCED": "ভারসাম্যপূর্ণ",
  "OVERSERVED": "প্রয়োজনের তুলনায় বেশি সহায়তা",
  "REMOTE CHAR": "দুর্গম চর",
  "Food & Safe Water": "খাদ্য ও নিরাপদ পানি",
  "Medical & ORS Kits": "চিকিৎসা ও ওআরএস কিট",
  "Shelter & Winter Aid": "আশ্রয় ও শীতবস্ত্র",
  "Rescue Boats & Transport": "উদ্ধার নৌকা ও পরিবহন",
  "Education & Solar Tech": "শিক্ষা ও সৌরপ্রযুক্তি",
  "Trained Volunteer Team": "প্রশিক্ষিত স্বেচ্ছাসেবক দল",
  "Open Field Dataset": "উন্মুক্ত মাঠপর্যায়ের ডেটা",
  "Shomonnoy (সমন্বয়) — System Documentation & Judge Guide": "Shomonnoy — সিস্টেম নথি ও ব্যবহার নির্দেশিকা",
  "Test Demo Login": "ডেমো লগইন পরীক্ষা করুন",
  "Open Role Workspace": "ভূমিকাভিত্তিক কর্মক্ষেত্র খুলুন",
  "Live Health Endpoint": "সার্ভিসের বর্তমান অবস্থা",
  "1. Project Overview & Problem Statement": "১. প্রকল্প পরিচিতি ও সমস্যার বিবরণ",
  "Who Faces the Problem?": "কারা সমস্যাটির মুখোমুখি?",
  "The Coordination Gap": "সমন্বয়ের ঘাটতি",
  "How Shomonnoy Solves It (UN Target 17.17)": "Shomonnoy যেভাবে সমস্যার সমাধান করে",
  "Live Coverage Gap & Overlap Map": "সহায়তার ঘাটতি ও পুনরাবৃত্তির লাইভ মানচিত্র",
  "Pre-Flight Duplication Detector & Smart Redirects": "পুনরাবৃত্তি শনাক্তকরণ ও স্মার্ট পুনর্বণ্টন",
  "Cross-Organization Resource Sharing Pool": "সংস্থাগুলোর যৌথ সম্পদ ভান্ডার",
  "Ground-Truth Field Verification & Open Data": "মাঠপর্যায়ে যাচাই ও উন্মুক্ত ডেটা",
  "Role-Based Demo Credentials (All Roles Ready Immediately)": "ভূমিকাভিত্তিক ডেমো প্রবেশতথ্য",
  "Go to 1-Click Login Page →": "এক-ক্লিক লগইন পাতায় যান →",
  "Mission Planner": "কার্যক্রম পরিকল্পনা",
  "Resource Sharing": "সম্পদ ভাগাভাগি",
  "Field Reports": "মাঠপর্যায়ের প্রতিবেদন",
  "Admin Controls": "অ্যাডমিন নিয়ন্ত্রণ",
  "Launch Mission": "কার্যক্রম শুরু করুন",
  "Publish Resource": "সম্পদ প্রকাশ করুন",
  "Submit Field Report": "মাঠপর্যায়ের প্রতিবেদন জমা দিন",
  "Search missions...": "কার্যক্রম খুঁজুন...",
  "All Missions": "সব কার্যক্রম",
  "Overlap Only": "শুধু পুনরাবৃত্তি",
  "No missions found.": "কোনো কার্যক্রম পাওয়া যায়নি।",
  "No partnerships yet.": "এখনো কোনো অংশীদারিত্ব নেই।",
  "No field reports yet.": "এখনো কোনো মাঠপর্যায়ের প্রতিবেদন নেই।",
  "Loading...": "লোড হচ্ছে...",
  Save: "সংরক্ষণ",
  Cancel: "বাতিল",
  Refresh: "রিফ্রেশ",
  "Download CSV": "CSV ডাউনলোড",
  "Audit Logs": "অডিট লগ",
  "Organization Verification": "সংস্থা যাচাই",
  "Platform Admin": "প্ল্যাটফর্ম অ্যাডমিন",
  "Partner Organization": "অংশীদার সংস্থা",
  "Field Coordinator": "মাঠ সমন্বয়কারী",
  "Donor / Public Observer": "দাতা / জনসাধারণের পর্যবেক্ষক",
  "Bangladesh Real-Time Relief & Overlap Geo-Map": "বাংলাদেশের রিয়েল-টাইম ত্রাণ ও পুনরাবৃত্তি মানচিত্র",
  "Live GPS": "লাইভ জিপিএস",
  "Interactive Bangladesh map (OpenStreetMap & Esri GIS) · Hover or click any marker":
    "বাংলাদেশের ইন্টারঅ্যাকটিভ মানচিত্র (OpenStreetMap ও Esri GIS) · যেকোনো চিহ্নে ক্লিক করুন",
  Map: "মানচিত্র",
  "Clean GIS": "পরিষ্কার জিআইএস",
  Satellite: "স্যাটেলাইট",
  Dark: "ডার্ক",
  All: "সব",
  "Critical Gaps": "জরুরি ঘাটতি",
  "Overlap Alerts": "পুনরাবৃত্তি সতর্কতা",
  Corridors: "করিডর",
  ON: "চালু",
  OFF: "বন্ধ",
  Focus: "কেন্দ্র করুন",
  Reset: "রিসেট",
  "Zoom to selected zone": "নির্বাচিত এলাকায় জুম করুন",
  "Reset full Bangladesh view": "বাংলাদেশের সম্পূর্ণ মানচিত্র দেখুন",
  Critical: "জরুরি",
  "Critical Gap": "জরুরি ঘাটতি",
  "Overlap Alert": "পুনরাবৃত্তি সতর্কতা",
  "Smart Redirect Corridor": "স্মার্ট পুনর্বণ্টন করিডর",
  "Relieves aid duplication": "সহায়তার পুনরাবৃত্তি কমায়",
  Coverage: "কভারেজ",
  "Click to inspect & match resources": "তথ্য দেখতে ও সম্পদ খুঁজতে ক্লিক করুন",
  Overlap: "পুনরাবৃত্তি",
  "Effective Need vs. Planned & Verified Delivered Aid": "প্রকৃত চাহিদা, পরিকল্পিত ও যাচাইকৃত সহায়তা",
  "Top priority districts sorted by real-time gap severity score.":
    "ঘাটতির মাত্রা অনুযায়ী অগ্রাধিকারপ্রাপ্ত জেলাগুলো।",
  "Effective Need": "প্রকৃত চাহিদা",
  "Planned Aid": "পরিকল্পিত সহায়তা",
  "Verified Delivered": "যাচাইকৃত সরবরাহ",
  "National Equity & Overlap Balance": "জাতীয় সহায়তা ও পুনরাবৃত্তির ভারসাম্য",
  "Distribution of monitored Bangladesh zones by coordination status.":
    "সমন্বয়ের অবস্থা অনুযায়ী পর্যবেক্ষিত এলাকার বণ্টন।",
  "Redirectable Surplus Detected": "পুনর্বণ্টনযোগ্য উদ্বৃত্ত শনাক্ত হয়েছে",
  "Interactive “What-If” Aid Redistribution Simulator": "ইন্টারঅ্যাকটিভ সহায়তা পুনর্বণ্টন সিমুলেটর",
  "See How Eliminating Overlap Rescues Underserved Households Instantly":
    "সহায়তার পুনরাবৃত্তি কমিয়ে কীভাবে দ্রুত পরিবারে সহায়তা পৌঁছায় দেখুন",
  "Slide to simulate redirecting overlapping relief units from a saturated hub to a remote critical-gap zone.":
    "অতিরিক্ত সহায়তাপ্রাপ্ত এলাকা থেকে জরুরি ঘাটতির এলাকায় সহায়তা পুনর্বণ্টনের পরিমাণ নির্ধারণ করুন।",
  "Execute Real Redirect in Workspace": "কর্মক্ষেত্রে প্রকৃত পুনর্বণ্টন করুন",
  "From Overserved Hub": "অতিরিক্ত সহায়তাপ্রাপ্ত এলাকা থেকে",
  "To Critical-Gap Zone": "জরুরি ঘাটতির এলাকায়",
  "Units to Redirect": "পুনর্বণ্টনের একক",
  "aid units": "সহায়তার একক",
  "Corridor:": "দূরত্ব:",
  "direct": "সরাসরি",
  "Overlap waste eliminated!": "অতিরিক্ত সহায়তা অপচয় দূর হয়েছে!",
  "Overlap significantly reduced": "সহায়তার পুনরাবৃত্তি উল্লেখযোগ্যভাবে কমেছে",
  "Relief Boost": "ত্রাণ সহায়তা বৃদ্ধি",
  "coverage jump": "কভারেজ বৃদ্ধি",
  "Net New Impact": "নতুন প্রভাব",
  "Additional underserved households reached with zero extra budget":
    "অতিরিক্ত বাজেট ছাড়াই আরও পরিবারের কাছে সহায়তা পৌঁছেছে",
  "Read-only donor/CSR view: inspect gap analytics, verify multi-org partnerships, export open CSV/JSON impact ledger.":
    "শুধু-পাঠ্য দাতা/CSR দৃশ্য: ঘাটতির বিশ্লেষণ দেখুন, অংশীদারিত্ব যাচাই করুন এবং CSV/JSON প্রতিবেদন রপ্তানি করুন।",
  "Verify pending organizations, review overlap alerts, inspect immutable audit logs, manage system governance.":
    "অপেক্ষমাণ সংস্থা যাচাই, পুনরাবৃত্তি সতর্কতা পর্যালোচনা, অডিট লগ দেখা ও সিস্টেম পরিচালনা করুন।",
  "Launch missions with live duplicate-effort detection, share surplus assets, approve incoming partnership requests.":
    "পুনরাবৃত্তি শনাক্ত করে কার্যক্রম শুরু, উদ্বৃত্ত সম্পদ ভাগ এবং অংশীদারিত্বের অনুরোধ অনুমোদন করুন।",
  "Second partner org to test cross-organization resource requests, joint missions, and bidirectional partnership workflows.":
    "সম্পদ চাওয়া, যৌথ কার্যক্রম এবং দুইমুখী অংশীদারিত্ব পরীক্ষা করার দ্বিতীয় সংস্থা।",
  "Submit ground-truth need assessments (updates zone gap scores live) and mission delivery check-ins.":
    "প্রয়োজন মূল্যায়ন জমা দিন এবং কার্যক্রমে সরবরাহ যাচাই করুন; এলাকার ঘাটতির স্কোর হালনাগাদ হবে।",
  "Coordination workspace": "সমন্বয় কর্মক্ষেত্র",
  "Active session": "সক্রিয় সেশন",
  "Not signed in yet — pick any demo role below to test RBAC permissions live.":
    "এখনো সাইন ইন করেননি — RBAC অনুমতি পরীক্ষা করতে নিচে একটি ডেমো ভূমিকা বেছে নিন।",
  "Refresh Live DB": "লাইভ ডেটাবেস রিফ্রেশ",
  "Open CSV": "CSV খুলুন",
  "1-Click Judge Role Switcher (Tests Server-Side RBAC & Cross-Org Approval)":
    "এক-ক্লিকে ভূমিকা বদল (সার্ভার RBAC ও আন্তঃসংস্থা অনুমোদন পরীক্ষা)",
  Missions: "কার্যক্রম",
  "Resources & partnerships": "সম্পদ ও অংশীদারিত্ব",
  "Field reports": "মাঠপর্যায়ের প্রতিবেদন",
  "Admin logs": "অ্যাডমিন লগ",
  "Launch Mission with Live Conflict Analysis": "সংঘাত বিশ্লেষণসহ কার্যক্রম শুরু করুন",
  "Organization or Admin Role Required": "সংস্থা বা অ্যাডমিন ভূমিকা প্রয়োজন",
  "You are currently": "আপনি বর্তমানে",
  "signed in as": "এই ভূমিকায় সাইন ইন করেছেন:",
  "not signed in": "সাইন ইন করা নেই",
  "Use the 1-Click Role Switcher above to switch to": "ভূমিকা বদলাতে উপরের এক-ক্লিক ভূমিকা পরিবর্তক ব্যবহার করুন:",
  "Mission Title": "কার্যক্রমের শিরোনাম",
  "Target Zone": "লক্ষ্য এলাকা",
  cov: "কভারেজ",
  "Aid Category": "সহায়তার ধরন",
  "Planned Aid Units": "পরিকল্পিত সহায়তার একক",
  "Volunteers Assigned": "নিয়োজিত স্বেচ্ছাসেবক",
  "Pre-Flight Check": "আগাম যাচাই",
  "Smart Redirect Recommendations (1-Click)": "স্মার্ট পুনর্বণ্টনের পরামর্শ (এক-ক্লিক)",
  "households helped": "টি পরিবার সহায়তা পাবে",
  "Switch Zone": "এলাকা বদলান",
  "Saving to PostgreSQL...": "PostgreSQL-এ সংরক্ষণ হচ্ছে...",
  "Launch Coordinated Mission": "সমন্বিত কার্যক্রম শুরু করুন",
  "Active Missions Across Bangladesh": "বাংলাদেশজুড়ে সক্রিয় কার্যক্রম",
  "View on Live Map →": "লাইভ মানচিত্রে দেখুন →",
  "Search mission, org, or district...": "কার্যক্রম, সংস্থা বা জেলা খুঁজুন...",
  "Overlap Alerts Only": "শুধু পুনরাবৃত্তি সতর্কতা",
  OVERLAP: "পুনরাবৃত্তি",
  units: "একক",
  "Redirect to": "পুনর্বণ্টন করুন:",
  "Joint Partnership Requests & Approvals": "যৌথ অংশীদারিত্বের অনুরোধ ও অনুমোদন",
  "Only the resource-owning organization (or Platform Admin) can approve/decline incoming requests—enforced with server-side object-level authorization.":
    "শুধু সম্পদ-মালিক সংস্থা (বা প্ল্যাটফর্ম অ্যাডমিন) অনুমোদন বা প্রত্যাখ্যান করতে পারে; সার্ভারে অনুমতি যাচাই হয়।",
  Provider: "সরবরাহকারী",
  Requester: "অনুরোধকারী",
  Note: "নোট",
  "Approve & Allocate Stock": "অনুমোদন ও মজুত বরাদ্দ",
  Decline: "প্রত্যাখ্যান",
  "Smart Cross-Org Resource Matcher": "সংস্থাগুলোর মধ্যে স্মার্ট সম্পদ অনুসন্ধান",
  Target: "লক্ষ্য",
  "All Categories": "সব ধরন",
  Available: "উপলব্ধ",
  "Staged at": "সংরক্ষিত স্থান:",
  "Requested quantity": "অনুরোধের পরিমাণ",
  "Joint mission purpose...": "যৌথ কার্যক্রমের উদ্দেশ্য...",
  "Request Share": "সম্পদ চেয়ে অনুরোধ",
  "Publish Surplus Asset to Partner Pool": "উদ্বৃত্ত সম্পদ অংশীদারদের ভান্ডারে দিন",
  "Switch to a Partner Organization or Admin role to publish shareable assets.":
    "ভাগযোগ্য সম্পদ প্রকাশ করতে অংশীদার সংস্থা বা অ্যাডমিন হিসেবে প্রবেশ করুন।",
  "Resource Title": "সম্পদের শিরোনাম",
  "e.g., Portable Solar Water Filters": "যেমন: বহনযোগ্য সৌর পানি ফিল্টার",
  Category: "ধরন",
  "Staging Zone": "সংরক্ষণের এলাকা",
  Quantity: "পরিমাণ",
  Unit: "একক",
  "packs / boats / blankets": "প্যাকেট / নৌকা / কম্বল",
  "Description & Handoff Notes": "বিবরণ ও হস্তান্তরের তথ্য",
  "Describe readiness, pickup point, and preferred partner use...":
    "প্রস্তুতির অবস্থা, সংগ্রহস্থল ও সম্পদ ব্যবহারের বিবরণ দিন...",
  "Publish to Shared Pool": "যৌথ ভান্ডারে প্রকাশ করুন",
  "Submit Ground-Truth Field Assessment / Check-In": "মাঠপর্যায়ের চাহিদা যাচাই / সরবরাহ প্রতিবেদন জমা দিন",
  "Switch to": "পরিবর্তন করুন:",
  or: "অথবা",
  "using the 1-Click Role Switcher above to submit live ground-truth updates.":
    "লাইভ মাঠপর্যায়ের তথ্য জমা দিতে উপরের এক-ক্লিক ভূমিকা পরিবর্তক ব্যবহার করুন।",
  "Report Unmet Gap": "অপূর্ণ চাহিদা জানান",
  "Verify Aid Delivery": "সহায়তা সরবরাহ যাচাই",
  Zone: "এলাকা",
  "Mission to Verify": "যাচাইয়ের কার্যক্রম",
  "Urgent Category": "জরুরি সহায়তার ধরন",
  "Additional Gap Units": "অতিরিক্ত ঘাটতির একক",
  "Verified Units Delivered": "যাচাইকৃত সরবরাহের একক",
  "Field Observation Summary": "মাঠপর্যবেক্ষণের সারাংশ",
  "e.g., Verified 120 riverside households in outer char without warm blankets...":
    "যেমন: নদীতীরের চরে ১২০টি পরিবারের শীতবস্ত্রের প্রয়োজন যাচাই হয়েছে...",
  "Submit Ground-Truth Report": "মাঠপর্যায়ের প্রতিবেদন জমা দিন",
  "Field Verification Stream": "মাঠপর্যায়ের যাচাইকরণ প্রতিবেদন",
  "Need Units": "প্রয়োজনের একক",
  "Platform Admin Access Only": "শুধু প্ল্যাটফর্ম অ্যাডমিনের প্রবেশাধিকার",
  "Organization verification and immutable audit logs are strictly protected by server-side Admin RBAC. Click":
    "সংস্থা যাচাই ও অডিট লগ সার্ভার-নিয়ন্ত্রিত অ্যাডমিন RBAC দিয়ে সুরক্ষিত। দেখতে ক্লিক করুন",
  "in the Role Switcher above to inspect this panel.": "উপরের ভূমিকা পরিবর্তকে এই প্যানেল দেখুন।",
  "Partner Organization Verification Queue": "অংশীদার সংস্থা যাচাইয়ের তালিকা",
  members: "সদস্য",
  "Approve Verification": "যাচাই অনুমোদন করুন",
  "Immutable Governance Audit Trail": "পরিবর্তন-অযোগ্য পরিচালনা অডিট লগ",
  Action: "কার্যক্রম",
  Actor: "ব্যবহারকারী",
  Details: "বিবরণ",
  "every account language preference follows the signed-in user across devices":
    "প্রতিটি অ্যাকাউন্টের ভাষা পছন্দ ব্যবহারকারীর সঙ্গে বিভিন্ন ডিভাইসে সংরক্ষিত থাকে",
  "Save the signed-in user's English or Bengali language preference.":
    "সাইন ইন করা ব্যবহারকারীর ইংরেজি বা বাংলা ভাষা পছন্দ সংরক্ষণ করে।",
  "Sessions use signed": "সেশনে স্বাক্ষরিত",
  "JWT cookies.": "JWT কুকি ব্যবহৃত হয়।",
  "Invalid email or password": "ইমেইল বা পাসওয়ার্ড সঠিক নয়",
  "Sign in failed": "সাইন ইন ব্যর্থ হয়েছে",
  "Verified ✓ (Revoke)": "যাচাইকৃত ✓ (প্রত্যাহার)",
  "Pending": "অপেক্ষমাণ",
  "APPROVED": "অনুমোদিত",
  "PENDING": "অপেক্ষমাণ",
  "DECLINED": "প্রত্যাখ্যাত",
  "COMPLETED": "সম্পন্ন",
  "ACTIVE": "চলমান",
  "PLANNED": "পরিকল্পিত",
  "REDIRECTED": "পুনর্বণ্টিত",
  "NEED_ASSESSMENT": "চাহিদা মূল্যায়ন",
  "DELIVERY_CHECKIN": "সরবরাহ যাচাই",
  "All (": "সব (",
  "Critical Gaps (": "জরুরি ঘাটতি (",
  "Overlap Alerts (": "পুনরাবৃত্তি সতর্কতা (",
  "Mission launched! Live map & gap scores updated":
    "কার্যক্রম শুরু হয়েছে! লাইভ মানচিত্র ও ঘাটতির স্কোর হালনাগাদ হয়েছে",
  "Mission redirected to": "কার্যক্রম পুনর্বণ্টন করা হয়েছে:",
  "Overlap reduced.": "পুনরাবৃত্তি কমেছে।",
  "Surplus resource published to the shared partner pool!": "উদ্বৃত্ত সম্পদ অংশীদারদের যৌথ ভান্ডারে প্রকাশিত হয়েছে!",
  "Joint partnership request sent to": "যৌথ অংশীদারিত্বের অনুরোধ পাঠানো হয়েছে:",
  "Switch to their account to approve it.": "অনুমোদন করতে তাদের অ্যাকাউন্টে প্রবেশ করুন।",
  Partnership: "অংশীদারিত্ব",
  "Resource inventory & audit log updated.": "সম্পদের মজুত ও অডিট লগ হালনাগাদ হয়েছে।",
  "Ground-truth field report recorded! Zone coverage & gap scores recalculated live.":
    "মাঠপর্যায়ের প্রতিবেদন নথিভুক্ত হয়েছে! এলাকার কভারেজ ও ঘাটতির স্কোর হালনাগাদ হয়েছে।",
  "Organization verified and logged in Audit Trail!": "সংস্থা যাচাই করে অডিট লগে নথিভুক্ত হয়েছে!",
  "Organization verification revoked.": "সংস্থার যাচাইকরণ প্রত্যাহার করা হয়েছে।",
  "Could not switch role": "ভূমিকা পরিবর্তন করা যায়নি",
  "Failed to launch mission": "কার্যক্রম শুরু করা যায়নি",
  "Redirect failed": "পুনর্বণ্টন ব্যর্থ হয়েছে",
  "Failed to share resource": "সম্পদ ভাগ করা যায়নি",
  "Could not submit partnership request": "অংশীদারিত্বের অনুরোধ জমা দেওয়া যায়নি",
  "Action failed": "কাজটি ব্যর্থ হয়েছে",
  "Could not submit field report": "মাঠপর্যায়ের প্রতিবেদন জমা দেওয়া যায়নি",
  "Verification update failed": "যাচাইকরণ হালনাগাদ ব্যর্থ হয়েছে",
  "Domain types, UN SDG 17 metadata, strict Zod schemas": "ডোমেইন টাইপ, UN SDG 17 তথ্য ও কঠোর Zod স্কিমা",
  "Pure coverage, gap-severity, overlap & Haversine matching engine":
    "কভারেজ, ঘাটতির মাত্রা, পুনরাবৃত্তি ও Haversine মিল নির্ণয়ের ইঞ্জিন",
  "bcrypt, HS256 JWT HttpOnly cookies, rate limiter, CSV injection guard":
    "bcrypt, HS256 JWT HttpOnly কুকি, রেট লিমিটার ও CSV ইনজেকশন প্রতিরোধ",
  "Drizzle ORM PostgreSQL schema (8 indexed tables) & idempotent seeder":
    "Drizzle ORM PostgreSQL স্কিমা (৮টি ইনডেক্সযুক্ত টেবিল) ও পুনরায় চালানো যায় এমন সিডার",
  "Business logic & object-level RBAC authorization": "ব্যবসায়িক লজিক ও অবজেক্ট-স্তরের RBAC অনুমোদন",
  "18 REST route handlers with unified JSON envelopes": "একই JSON কাঠামোর ১৮টি REST রুট হ্যান্ডলার",
  "Parameterized Drizzle SQL queries (zero SQL injection), strict CSP/HSTS/X-Frame-Options headers, Zod input validation, per-client rate limiting, IDOR checks on mission redirect & partnership approval, and zero committed secrets.":
    "প্যারামিটারযুক্ত Drizzle SQL, কঠোর CSP/HSTS/X-Frame-Options হেডার, Zod ইনপুট যাচাই, ক্লায়েন্টভিত্তিক রেট লিমিট, মিশন পুনর্বণ্টন ও অংশীদারিত্ব অনুমোদনে IDOR যাচাই এবং কোনো গোপন তথ্য কমিট না করার ব্যবস্থা।",
  "Full-stack App Router & REST API handlers": "ফুল-স্ট্যাক App Router ও REST API হ্যান্ডলার",
  "Type safety & responsive UI styling": "টাইপ নিরাপত্তা ও রেসপনসিভ UI স্টাইল",
  "Real interactive Bangladesh geographic map with Map/Clean GIS/Satellite/Dark layers & redirect corridors":
    "Map/Clean GIS/Satellite/Dark স্তর ও পুনর্বণ্টন করিডরসহ বাংলাদেশের ইন্টারঅ্যাকটিভ মানচিত্র",
  "Relational SQL persistence": "রিলেশনাল SQL ডেটা সংরক্ষণ",
  "Dual-mode caching": "দুই ধরনের ক্যাশিং",
  "distributed rate limiting": "বিতরণকৃত রেট লিমিটিং",
  "Schema validation, HS256 JWT sessions, password hashing":
    "স্কিমা যাচাই, HS256 JWT সেশন ও পাসওয়ার্ড হ্যাশিং",
  "Interactive bar & donut impact charts + accessible icons":
    "ইন্টারঅ্যাকটিভ বার ও ডোনাট চার্ট এবং সহজে ব্যবহারযোগ্য আইকন",
  "Automated unit & security/cache test runner": "স্বয়ংক্রিয় ইউনিট ও নিরাপত্তা/ক্যাশ পরীক্ষা",
  "Tool Used": "ব্যবহৃত টুল",
  "What the AI Tool Assisted With": "AI টুলের সহায়তার ক্ষেত্র",
  "Accelerating project scaffolding, TypeScript/Drizzle boilerplate, SVG Bangladesh outline geometry, UI component drafts, and Vitest test case generation.":
    "প্রকল্পের কাঠামো, TypeScript/Drizzle বয়লারপ্লেট, বাংলাদেশের SVG আকৃতি, UI উপাদানের খসড়া ও Vitest পরীক্ষার কেস তৈরিতে সহায়তা।",
  "What Our Team Designed, Built & Verified": "আমাদের দলের নকশা, নির্মাণ ও যাচাই",
  "Framed the Bangladesh aid-overlap vs. remote-char gap problem, defined RBAC roles & partnership governance workflows, provisioned Neon PostgreSQL, verified live calculations/endpoints, authored demo script & deployment.":
    "বাংলাদেশে সহায়তার পুনরাবৃত্তি ও দুর্গম চরের ঘাটতির সমস্যা নির্ধারণ, RBAC ভূমিকা ও অংশীদারিত্ব প্রক্রিয়া তৈরি, Neon PostgreSQL স্থাপন, লাইভ হিসাব ও এন্ডপয়েন্ট যাচাই এবং ডেমো ও ডেপ্লয়মেন্ট প্রস্তুত।",
  "Optional Redis Backend": "ঐচ্ছিক Redis ব্যাকএন্ড",
  "Uses Upstash Redis automatically when": "Upstash Redis স্বয়ংক্রিয়ভাবে ব্যবহার করে যখন",
  "and seamlessly falls back to an in-memory LRU TTL cache and rate limiter when omitted.":
    "না থাকলে ইন-মেমোরি LRU TTL ক্যাশ ও রেট লিমিটারে স্বয়ংক্রিয়ভাবে ফিরে যায়।",
  "Union-Level Offline PWA Sync": "ইউনিয়ন-স্তরের অফলাইন PWA সিঙ্ক",
  "Current live map displays accurate district/upazila coordinates via Leaflet & CARTO tiles; roadmap adds union-level GeoJSON polygons and offline IndexedDB field sync for zero-signal chars.":
    "বর্তমান মানচিত্র Leaflet ও CARTO টাইল দিয়ে জেলা/উপজেলার স্থানাঙ্ক দেখায়; ভবিষ্যৎ পরিকল্পনায় ইউনিয়ন GeoJSON ও নেটওয়ার্কবিহীন চরের জন্য IndexedDB সিঙ্ক রয়েছে।",
  "Pre-Seeded Demo Accounts": "আগে থেকে তৈরি ডেমো অ্যাকাউন্ট",
  "Public self-registration and email/SMS OTP verification are intentionally disabled so evaluators can test all roles immediately.":
    "সব ভূমিকা সহজে পরীক্ষা করতে পাবলিক নিবন্ধন ও ইমেইল/SMS OTP যাচাই আপাতত বন্ধ রাখা হয়েছে।",
  "percentage and 0–100 gap severity scoring across 12 Bangladesh zones.":
    "বাংলাদেশের ১২টি এলাকায় শতাংশভিত্তিক কভারেজ ও ০–১০০ ঘাটতির স্কোর দেখায়।",
  "flags overlapping missions and suggests nearby high-gap zones using Haversine distance.":
    "পুনরাবৃত্ত কার্যক্রম চিহ্নিত করে এবং Haversine দূরত্বে কাছের বেশি-ঘাটতির এলাকা প্রস্তাব করে।",
  "two-organization partnership approval workflow with atomic stock updates.":
    "দুই সংস্থার অংশীদারিত্ব অনুমোদনের ধাপ এবং নির্ভুল মজুত হালনাগাদ করে।",
  "update unmet gaps and verified deliveries live, exportable as open CSV/JSON.":
    "অপূর্ণ চাহিদা ও যাচাইকৃত সরবরাহ তাৎক্ষণিক হালনাগাদ হয় এবং CSV/JSON হিসেবে রপ্তানি করা যায়।",
  "Every account below is pre-seeded in Neon PostgreSQL with bcrypt-hashed passwords. No registration, email verification, or manual approval is required.":
    "নিচের প্রতিটি অ্যাকাউন্ট Neon PostgreSQL-এ bcrypt-হ্যাশ করা পাসওয়ার্ডসহ আগে থেকে তৈরি। নিবন্ধন, ইমেইল যাচাই বা ম্যানুয়াল অনুমোদনের প্রয়োজন নেই।",
  "Public": "সবার জন্য",
  "Authenticated": "সাইন ইন প্রয়োজন",
  "ADMIN only": "শুধু অ্যাডমিন",
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  t: (text: string) => string;
  preferenceError: string | null;
  preferenceReady: boolean;
  preferenceSaving: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): Language {
  return window.localStorage.getItem("shomonnoy-language") === "bn" ? "bn" : "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [hasAccount, setHasAccount] = useState(false);
  const [preferenceError, setPreferenceError] = useState<string | null>(null);
  const [preferenceReady, setPreferenceReady] = useState(false);
  const [preferenceSaving, setPreferenceSaving] = useState(false);

  const syncLanguage = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setHasAccount(false);
        setLanguageState(readStoredLanguage());
        return;
      }

      const accountLanguage = payload.data.user?.preferredLanguage;
      if (accountLanguage === "en" || accountLanguage === "bn") {
        setHasAccount(true);
        setLanguageState(accountLanguage);
        window.localStorage.setItem("shomonnoy-language", accountLanguage);
      } else {
        setHasAccount(false);
        setLanguageState(readStoredLanguage());
      }
    } catch {
      setHasAccount(false);
      setLanguageState(readStoredLanguage());
    } finally {
      setPreferenceReady(true);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void syncLanguage());
    window.addEventListener("shomonnoy-auth-changed", syncLanguage);
    return () => window.removeEventListener("shomonnoy-auth-changed", syncLanguage);
  }, [syncLanguage]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    async (nextLanguage: Language) => {
      const previousLanguage = language;
      setLanguageState(nextLanguage);
      setPreferenceError(null);
      window.localStorage.setItem("shomonnoy-language", nextLanguage);
      if (!hasAccount) return;

      setPreferenceSaving(true);
      try {
        const response = await fetch("/api/auth/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: nextLanguage }),
        });
        const payload = await response.json();
        if (!response.ok || !payload.ok) {
          throw new Error(payload.error || "Could not save your language preference.");
        }
      } catch (error) {
        setLanguageState(previousLanguage);
        window.localStorage.setItem("shomonnoy-language", previousLanguage);
        setPreferenceError(
          error instanceof Error ? error.message : "Could not save your language preference."
        );
      } finally {
        setPreferenceSaving(false);
      }
    },
    [hasAccount, language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (text) => (language === "bn" ? BENGALI_TRANSLATIONS[text] ?? text : text),
      preferenceError,
      preferenceReady,
      preferenceSaving,
    }),
    [language, preferenceError, preferenceReady, preferenceSaving, setLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
