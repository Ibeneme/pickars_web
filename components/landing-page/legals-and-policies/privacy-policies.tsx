"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FiShield,
  FiEye,
  FiLock,
  FiMapPin,
  FiInfo,
  FiMail,
  FiUsers,
  FiDatabase,
  FiTrash2,
  FiFileText,
  FiLayers,
  FiCamera,
  FiKey,
  FiLink,
  FiDollarSign,
  FiTrendingUp,
  FiSmartphone,
  FiMessageCircle,
  FiPackage,
} from "react-icons/fi"; // Adjust import path if using react-icons/fi directly

const PrivacyPolicy: React.FC = () => {
  const [activeSection, setActiveSection] = useState("intro");

  const sections = [
    { id: "intro", label: "Overview", icon: <FiShield /> },
    { id: "collection", label: "Data We Collect", icon: <FiInfo /> },
    { id: "use", label: "How We Use Data", icon: <FiLock /> },
    { id: "location", label: "Location Services", icon: <FiMapPin /> },
    { id: "features", label: "Delivery Features", icon: <FiPackage /> },
    { id: "sharing", label: "Data Sharing", icon: <FiUsers /> },
    { id: "cookies", label: "Cookies", icon: <FiEye /> },
    { id: "retention", label: "Retention & Deletion", icon: <FiTrash2 /> },
    { id: "choices", label: "Your Choices", icon: <FiDatabase /> },
    { id: "legal", label: "Legal Basis", icon: <FiFileText /> },
    { id: "contact", label: "Contact Us", icon: <FiMail /> },
  ];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setActiveSection(id);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-[140px] md:pt-[180px] font-['Lufga'] py-16 md:py-24 px-5 md:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-16 md:mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <span className="text-xs font-black uppercase tracking-[0.4em] text-red-600 mb-4 block">
              Trust & Security
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-[#121212] leading-[0.95] mb-6">
              Privacy <span className="text-gray-300">Policy.</span>
            </h1>
            <p className="text-gray-500 text-lg md:text-xl leading-relaxed max-w-2xl">
              At <strong>Pickars Courier Limited</strong> (“Pickars”, “we”,
              “us”), transparency is a core value. This notice explains what
              personal data we collect, how we use it, and the choices you have
              when you use our dispatch rider services in Port Harcourt,
              Nigeria.
            </p>
            <p className="mt-4 text-sm text-gray-400">
              Last updated: 7 December 2026
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Sticky Side Nav */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-36 h-fit">
            <nav className="space-y-1.5">
              {sections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => scrollToSection(sec.id)}
                  className={`w-full flex items-center gap-3.5 px-5 py-3.5 rounded-2xl font-bold transition-all text-left ${
                    activeSection === sec.id
                      ? "bg-[#121212] text-white"
                      : "text-gray-400 hover:bg-gray-100 hover:text-[#121212]"
                  }`}
                >
                  <span className="text-lg">{sec.icon}</span>
                  <span className="text-xs uppercase tracking-widest">
                    {sec.label}
                  </span>
                </button>
              ))}
            </nav>

            <div className="mt-10 p-7 bg-red-600 rounded-[28px] text-white">
              <h4 className="font-black text-lg mb-2">Need Help?</h4>
              <p className="text-red-100 text-sm mb-5 leading-relaxed">
                Questions about your data or this policy? Reach out to our team.
              </p>
              <a
                href="mailto:support@pickars.com"
                className="block text-center bg-white text-red-600 py-3 rounded-xl font-bold text-sm hover:bg-gray-50 transition"
              >
                Email Privacy Team
              </a>
            </div>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-20 md:space-y-28">
            {/* 1. Overview */}
            <section id="intro" className="scroll-mt-36">
              <div className="p-8 md:p-12 bg-white border border-gray-100 rounded-[40px]">
                <h2 className="text-2xl md:text-3xl font-black mb-6 flex items-center gap-4">
                  <span className="h-9 w-1 bg-red-600 rounded-full" />
                  1. Overview
                </h2>
                <div className="space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
                  <p>
                    This Privacy Notice applies when you use the Pickars app or
                    website to request or receive dispatch rider / courier
                    services in <strong>Port Harcourt, Nigeria</strong>.
                  </p>
                  <p>
                    It covers customers who request deliveries (in the app, on
                    our website or through the Pickars WhatsApp channel), order
                    senders and recipients, and people who open a shared
                    tracking or payment link. It also covers dispatch riders who
                    use the Pickars Drivers app, for the data described here
                    (account and vehicle details, location while online or on a
                    job, parcel photos, device details, bug reports, chat and
                    calls); any additional terms in a rider&apos;s agreement with
                    Pickars also apply.
                  </p>
                  <p>
                    Pickars operates only in Port Harcourt for now. Our data
                    practices are designed to comply with the{" "}
                    <strong>Nigeria Data Protection Act 2023</strong> and the
                    Nigeria Data Protection Regulation (NDPR), as well as other
                    applicable Nigerian laws.
                  </p>
                  <p>
                    Personal data means any information that identifies you or
                    can be used to identify you — for example your name, phone
                    number, email address, delivery addresses, and location
                    data.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Data Collection */}
            <section id="collection" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                2. The Data We Collect
              </h2>
              <div className="space-y-6">
                <div className="p-8 bg-white border border-gray-100 rounded-[32px]">
                  <h3 className="font-black text-xl mb-4 text-[#121212]">
                    A. Data you provide
                  </h3>
                  <ul className="space-y-3 text-gray-600">
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Account information</strong> — full name, phone
                        number, email address, profile photo, and payment
                        details.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Delivery details</strong> — pickup and drop-off
                        addresses (including every stop of a multi-pickup or
                        multi-drop-off delivery), special instructions, item
                        descriptions, and the sender and recipient contact
                        details you enter for each stop.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Identity verification</strong> —
                        government-issued ID or selfie when required for certain
                        high-value or restricted deliveries.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>User content</strong> — ratings, feedback,
                        photos of packages, and messages sent through the app.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Settings & choices</strong> — your Delivery PIN
                        preference, saved delivery places, and your agreement to
                        our Terms and this Privacy Policy when you sign up.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Bug reports</strong> — the description you write
                        and any screenshot you choose to attach.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="p-8 bg-white border border-gray-100 rounded-[32px]">
                  <h3 className="font-black text-xl mb-4 text-[#121212]">
                    B. Data collected when you use our services
                  </h3>
                  <ul className="space-y-3 text-gray-600">
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Location data</strong> — approximate and (with
                        your permission) precise location so we can match you
                        with nearby dispatch riders and track deliveries.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Order & trip information</strong> — date/time,
                        pickup & drop-off points, distance, order value, payment
                        method, and delivery status.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Device & usage data</strong> — device
                        identifier, brand and model, operating system and
                        version, app version and build, network type, language,
                        time zone, IP address, crash logs, and how you interact
                        with the app. We keep your current device and your last
                        few devices.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Communications</strong> — in-app chat messages and
                        photos, in-app call details (not call audio — calls are
                        not recorded), and customer support conversations.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Parcel photos</strong> — up to five photos of
                        the parcel taken by the Rider at pickup.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Payments & Wallet</strong> — payment method,
                        payment references and status (from our payment
                        processor; we don&apos;t store full card numbers),
                        vouchers, and your Pickars Coins balance and history.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        <strong>Diagnostics</strong> — when you send a bug
                        report: your app and device versions, the screen you
                        were on, recent screens and the paths and status codes
                        of recent app requests.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="p-8 bg-white border border-gray-100 rounded-[32px]">
                  <h3 className="font-black text-xl mb-4 text-[#121212]">
                    C. Data from other sources
                  </h3>
                  <ul className="space-y-3 text-gray-600">
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        Payment processors and banks (for transaction
                        verification).
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        Identity verification and fraud-prevention partners.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>
                        Other users (e.g. when someone books a delivery for
                        you).
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-red-600 font-bold">•</span>
                      <span>Public authorities when required by law.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 3. How We Use Data */}
            <section id="use" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                3. How We Use Your Data
              </h2>
              <div className="bg-white border border-gray-100 rounded-[40px] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="p-6 md:p-8 text-xs uppercase tracking-widest font-black text-gray-400">
                          Purpose
                        </th>
                        <th className="p-6 md:p-8 text-xs uppercase tracking-widest font-black text-gray-400">
                          Examples
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-gray-600">
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Providing the service
                        </td>
                        <td className="p-6 md:p-8">
                          Matching you with available dispatch riders,
                          calculating fares, processing payments, sending
                          delivery updates, and generating receipts.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Safety & security
                        </td>
                        <td className="p-6 md:p-8">
                          Verifying accounts, detecting and preventing fraud,
                          enforcing our Community Guidelines, and supporting
                          emergency situations.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Delivery features
                        </td>
                        <td className="p-6 md:p-8">
                          Routing multi-stop deliveries, showing parcel photos,
                          checking Delivery PINs, powering shared tracking pages
                          and payment links, in-app chat and calls, and your
                          Pickars Wallet.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Account & device security
                        </td>
                        <td className="p-6 md:p-8">
                          Showing your recent devices, limiting repeated sign-in
                          and verification-code attempts per device, and
                          spotting suspicious sign-ins.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Customer support
                        </td>
                        <td className="p-6 md:p-8">
                          Investigating complaints, resolving disputes, and
                          improving our support processes.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Product improvement
                        </td>
                        <td className="p-6 md:p-8">
                          Analysing usage patterns, fixing bugs, and developing
                          new features for Port Harcourt users.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Marketing (with choice)
                        </td>
                        <td className="p-6 md:p-8">
                          Sending promotional messages about Pickars services
                          (you can opt out at any time).
                        </td>
                      </tr>
                      <tr>
                        <td className="p-6 md:p-8 font-bold text-[#121212] align-top">
                          Legal & compliance
                        </td>
                        <td className="p-6 md:p-8">
                          Complying with Nigerian law, responding to lawful
                          requests from authorities, and protecting our legal
                          rights.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* 4. Location Services */}
            <section id="location" className="scroll-mt-36">
              <div className="p-8 md:p-12 bg-red-50 border border-red-100 rounded-[40px]">
                <h2 className="text-2xl md:text-3xl font-black mb-6 text-red-600 flex items-center gap-3">
                  <FiMapPin className="text-2xl" />
                  4. Location Services
                </h2>
                <div className="space-y-5 text-red-900/80 text-base md:text-lg leading-relaxed">
                  <p>
                    Location data is essential for Pickars to function. We use
                    GPS, network, and Wi-Fi information to:
                  </p>
                  <ul className="space-y-2 ml-1">
                    <li className="flex gap-3">
                      <span className="font-bold">•</span>
                      Match you with the nearest available dispatch rider
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">•</span>
                      Show real-time tracking of your delivery
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">•</span>
                      Calculate accurate fares and ETAs
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold">•</span>
                      Improve safety and route efficiency in Port Harcourt
                    </li>
                  </ul>
                  <p>
                    You can turn precise location access on or off in your
                    device settings or inside the Pickars app (Account → Privacy
                    → Location). Without location permission the app may still
                    work, but you will need to enter addresses manually and
                    real-time tracking will be limited.
                  </p>
                </div>
              </div>
            </section>

            {/* 5. Delivery Features & Your Data */}
            <section id="features" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                5. Delivery Features & Your Data
              </h2>
              <div className="grid md:grid-cols-2 gap-5 text-gray-600 text-sm md:text-base leading-relaxed">
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiLayers className="text-red-600 shrink-0" /> Multi-pickup & multi-drop-off
                  </h4>
                  <p>
                    For each stop we store the address and map position, and
                    the contact name, phone number, items and notes you enter
                    (for example, the sender at each pickup or the receiver at
                    each drop-off). The Rider sees what they need to complete
                    each stop. Only enter contacts you have permission to
                    share.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiCamera className="text-red-600 shrink-0" /> Parcel pickup photos
                  </h4>
                  <p>
                    Riders take up to five photos of the parcel at pickup. The
                    photos are stored with the delivery, shown to the sender in
                    the app and on the delivery&apos;s tracking page, and used to
                    resolve claims and disputes.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiKey className="text-red-600 shrink-0" /> Delivery Confirmation PIN
                  </h4>
                  <p>
                    If you turn on the optional Delivery PIN, we generate a
                    4-digit PIN and store it separately from the delivery
                    record. Only the sender&apos;s account can view it — it is
                    never sent to the Rider, shown on tracking pages or included
                    in notifications. We record PIN attempts to stop guessing.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiLink className="text-red-600 shrink-0" /> Live tracking links & web payments
                  </h4>
                  <p>
                    A shared tracking link shows only the delivery status,
                    general pickup and drop-off areas (no house numbers), the
                    Rider&apos;s first name and vehicle plate, the Rider&apos;s live
                    position while on the job, the ETA and parcel photos — never
                    phone numbers, emails, payment details or the Delivery PIN.
                    The Rider&apos;s position stops being shown once the delivery
                    ends, and the link expires a few days later. Payments made
                    from the link are processed by our payment processor; we
                    keep the payment reference and status and email the receipt
                    to the account that booked the delivery.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiDollarSign className="text-red-600 shrink-0" /> Pickars Wallet & Coins
                  </h4>
                  <p>
                    We keep your Coins balance and a history of each credit and
                    debit (rewards, bonuses, refunds and payments for
                    deliveries), and vouchers you redeem, to show you your
                    balance and prevent abuse.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiTrendingUp className="text-red-600 shrink-0" /> Surge pricing
                  </h4>
                  <p>
                    Surge pricing is switched on for everyone at busy times
                    based on overall demand and Rider availability. It is not
                    personalised: we do not use your profile, device or history
                    to set your price.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiSmartphone className="text-red-600 shrink-0" /> Device details & bug reports
                  </h4>
                  <p>
                    When you sign in we record device details (device
                    identifier, brand and model, operating system and version,
                    app version and build, network type, language and time
                    zone) to show your recent devices, limit repeated sign-in or
                    code requests from one device, detect fraud and fix
                    problems. If you send a bug report (for example, by shaking
                    your phone) it includes diagnostics — your app and device
                    versions, the screen you were on, recent screens visited and the paths and status codes of
                    recent app requests (never message contents, passwords,
                    codes or payment data) — and any screenshot you choose to
                    attach.
                  </p>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                  <h4 className="font-black text-[#121212] mb-3 flex items-center gap-2">
                    <FiMessageCircle className="text-red-600 shrink-0" /> In-app chat & calling
                  </h4>
                  <p>
                    Chat messages and photos between you and the Rider are
                    stored with the delivery for support and safety. In-app
                    audio calls connect you directly without sharing phone
                    numbers; we do not record call audio, but we keep call
                    details such as who called, when, how long and how the call
                    ended.
                  </p>
                </div>
              </div>
            </section>

            {/* 6. Data Sharing */}
            <section id="sharing" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                6. How We Share Data
              </h2>
              <div className="space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
                <p>
                  We share personal data only when necessary to provide the
                  service or when required by law. We do <strong>not</strong>{" "}
                  sell your personal data.
                </p>
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                    <h4 className="font-black text-[#121212] mb-3">
                      With dispatch riders
                    </h4>
                    <p className="text-sm">
                      First name, pickup & drop-off locations, the contact
                      details entered for each stop, items and special
                      instructions — never your Delivery PIN or payment
                      details.
                    </p>
                  </div>
                  <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                    <h4 className="font-black text-[#121212] mb-3">
                      With service providers
                    </h4>
                    <p className="text-sm">
                      Payment processors (e.g. Paystack), mapping and address
                      services (Google Maps), messaging, SMS and email
                      providers (including WhatsApp, if you book through it),
                      cloud hosting and storage, and customer support tools —
                      all under contract and only for these purposes.
                    </p>
                  </div>
                  <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                    <h4 className="font-black text-[#121212] mb-3">
                      For legal reasons
                    </h4>
                    <p className="text-sm">
                      When required by Nigerian law, court order, or to protect
                      the safety of users or the public.
                    </p>
                  </div>
                  <div className="p-6 bg-white border border-gray-100 rounded-[28px]">
                    <h4 className="font-black text-[#121212] mb-3">
                      With your consent
                    </h4>
                    <p className="text-sm">
                      When you share a live tracking link: anyone with the link
                      can see the limited delivery details described in section
                      5 and pay for an unpaid delivery.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. Cookies */}
            <section id="cookies" className="scroll-mt-36">
              <div className="p-8 md:p-12 bg-[#121212] rounded-[40px] text-white">
                <h2 className="text-2xl md:text-3xl font-black mb-6 flex items-center gap-3">
                  <FiEye className="text-red-500" />
                  7. Cookies & Similar Technologies
                </h2>
                <div className="space-y-5 text-gray-300 text-base md:text-lg leading-relaxed">
                  <p>
                    We use cookies, device identifiers, and similar technologies
                    on our website and app to:
                  </p>
                  <ul className="space-y-2">
                    <li>• Keep you logged in</li>
                    <li>• Remember your preferences</li>
                    <li>• Understand how the service is used</li>
                    <li>• Measure the performance of our marketing</li>
                  </ul>
                  <p>
                    You can control cookies through your browser settings. Note
                    that disabling certain cookies may affect core features of
                    the Pickars platform.
                  </p>
                </div>
              </div>
            </section>

            {/* 8. Retention & Deletion */}
            <section id="retention" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                8. Data Retention & Deletion
              </h2>
              <div className="space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
                <p>
                  We keep your data only as long as necessary for the purposes
                  described in this notice or as required by Nigerian law.
                </p>
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    <span>
                      <strong>Account data</strong> — retained for the life of
                      your account.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    <span>
                      <strong>Order & location history</strong> — generally kept
                      for up to 7 years for tax, regulatory, and dispute
                      resolution purposes.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    <span>
                      <strong>Identity documents</strong> — deleted within a
                      short period after verification unless longer retention is
                      legally required.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    <span>
                      <strong>Tracking links</strong> — stop working a few days
                      after the delivery ends; the Rider&apos;s position is no
                      longer shown once it ends.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    <span>
                      <strong>Device records</strong> — your current device and
                      your last five devices; sign-in attempt counters are
                      deleted automatically when their time window ends.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    <span>
                      <strong>Parcel photos, chats, bug reports & Wallet
                      history</strong> — kept with the delivery, support ticket
                      or account they belong to, under the same periods as
                      above.
                    </span>
                  </li>
                </ul>
                <p>
                  You may request deletion of your account at any time through
                  the app (Account → Privacy → Delete Account) or by emailing
                  us. After a deletion request we generally remove your data
                  within 90 days, except where we must retain it for legal,
                  safety, or fraud-prevention reasons.
                </p>
              </div>
            </section>

            {/* 9. Your Choices */}
            <section id="choices" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                9. Your Choices & Rights
              </h2>
              <div className="space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
                <p>
                  Under the Nigeria Data Protection Act 2023 you have the right
                  to:
                </p>
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    Access the personal data we hold about you
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    Request correction of inaccurate data
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    Request deletion of your data (subject to legal exceptions)
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    Object to or restrict certain processing
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    Withdraw consent where processing is based on consent
                  </li>
                  <li className="flex gap-3">
                    <span className="text-red-600 font-bold">•</span>
                    Lodge a complaint with the Nigeria Data Protection Bureau
                    (NDPB)
                  </li>
                </ul>
                <p>
                  You can manage many of these preferences directly in the app
                  under <strong>Account → Privacy</strong>. For formal requests
                  please email{" "}
                  <a
                    href="mailto:support@pickars.com"
                    className="text-red-600 font-medium underline"
                  >
                    support@pickars.com
                  </a>
                  .
                </p>
              </div>
            </section>

            {/* 10. Legal Basis */}
            <section id="legal" className="scroll-mt-36">
              <h2 className="text-3xl md:text-4xl font-black mb-8 tracking-tight">
                10. Legal Bases for Processing
              </h2>
              <div className="space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
                <p>
                  We process your personal data on the following legal bases
                  under Nigerian data protection law:
                </p>
                <ul className="space-y-4">
                  <li>
                    <strong className="text-[#121212]">
                      Performance of a contract
                    </strong>{" "}
                    — when we need the data to provide the dispatch services you
                    request.
                  </li>
                  <li>
                    <strong className="text-[#121212]">Consent</strong> — for
                    certain optional features such as marketing messages,
                    precise location sharing, attaching screenshots to bug
                    reports, and sharing a live tracking link. You confirm you
                    have read this Privacy Policy when you sign up.
                  </li>
                  <li>
                    <strong className="text-[#121212]">
                      Legitimate interests
                    </strong>{" "}
                    — for safety, fraud prevention, service improvement, and
                    non-intrusive analytics, balanced against your rights.
                  </li>
                  <li>
                    <strong className="text-[#121212]">Legal obligation</strong>{" "}
                    — when Nigerian law requires us to process or retain the
                    data.
                  </li>
                </ul>
              </div>
            </section>

            {/* 11. Contact */}
            <section id="contact" className="scroll-mt-36">
              <div className="p-8 md:p-12 bg-white border border-gray-100 rounded-[40px]">
                <h2 className="text-2xl md:text-3xl font-black mb-6 flex items-center gap-3">
                  <FiMail className="text-red-600" />
                  11. Contact Us
                </h2>
                <div className="space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
                  <p>
                    If you have questions about this Privacy Notice or want to
                    exercise any of your rights, please contact us:
                  </p>
                  <div className="bg-gray-50 rounded-2xl p-6 space-y-2">
                    <p>
                      <strong>Pickars Courier Limited</strong>
                    </p>
                    <p>Port Harcourt, Rivers State, Nigeria</p>
                    <p>
                      Email:{" "}
                      <a
                        href="mailto:support@pickars.com"
                        className="text-red-600 font-medium"
                      >
                        support@pickars.com
                      </a>
                    </p>
                    <p>
                      Support:{" "}
                      <a
                        href="mailto:support@pickars.com"
                        className="text-red-600 font-medium"
                      >
                        support@pickars.com
                      </a>
                    </p>
                  </div>
                  <p className="text-sm text-gray-400">
                    We will respond to privacy requests within the timeframes
                    required by the Nigeria Data Protection Act 2023.
                  </p>
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="pt-10 border-t border-gray-100">
              <p className="text-gray-400 text-sm leading-relaxed">
                This Privacy Notice may be updated from time to time. When we
                make material changes we will notify you through the app or by
                email. Continued use of Pickars after an update constitutes
                acceptance of the revised notice to the extent permitted by law.
              </p>
              <p className="mt-4 text-gray-400 text-sm">
                © {new Date().getFullYear()} Pickars Courier Limited. All rights
                reserved. Operating exclusively in Port Harcourt, Nigeria.
              </p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;