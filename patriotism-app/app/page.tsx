"use client";

import { Account } from "@/components/auth-gate";
import { useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import AnnouncementsPanel from "@/components/announcements-panel";
import DiscussionsPanel from "@/components/discussions-panel";
import SchoolsPanel from "@/components/schools-panel";
import AdministrationPanel from "@/components/administration-panel";
import MeetingsPanel from "@/components/meetings-panel";
import SchoolReportsPanel from "@/components/school-reports-panel";
import ExploreUganda from "@/components/explore-uganda";

type PageName =
  | "Overview"
  | "Announcements"
  | "Discussions"
  | "School reports"
  | "Meetings"
  | "Schools"
  | "Administration"
  | "Explore Uganda";

const navigation: { name: PageName; icon: string }[] = [
  { name: "Overview", icon: "◫" },
  { name: "Explore Uganda", icon: "🌍" },
  { name: "Announcements", icon: "▤" },
  { name: "Discussions", icon: "◎" },
  { name: "School reports", icon: "▥" },
  { name: "Meetings", icon: "▦" },
  { name: "Schools", icon: "⌂" },
  { name: "Administration", icon: "⚙" },
];

const activities: {
  initials: string;
  title: string;
  detail: string;
  page: PageName;
}[] = [
  {
    initials: "NA",
    title: "National announcements",
    detail: "Updates shared with school coordinators",
    page: "Announcements",
  },
  {
    initials: "SR",
    title: "School reports",
    detail: "Suggestions, challenges and follow-up",
    page: "School reports",
  },
  {
    initials: "MT",
    title: "Programme meetings",
    detail: "Meeting schedules and joining links",
    page: "Meetings",
  },
];

export default function Home() {
  const [activePage, setActivePage] = useState<PageName>("Overview");
  const account = useContext(Account);
  const name = account?.full_name || account?.email || "Signed-in user";
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const admin = account?.role === "national_admin";
  const [dashboardStats, setDashboardStats] = useState({
    schools: "—",
    announcements: "—",
    openReports: "—",
    meetings: "—",
  });

  useEffect(() => {
    if (activePage !== "Overview") return;

    let cancelled = false;

    async function loadDashboardStats() {
      const now = new Date().toISOString();

      const [schools, announcements, reports, meetings] = await Promise.all([
        supabase.from("schools").select("id", { count: "exact", head: true }),
        supabase
          .from("announcements")
          .select("id", { count: "exact", head: true })
          .eq("published", true),
        supabase
          .from("school_reports")
          .select("id", { count: "exact", head: true })
          .eq("status", "open"),
        supabase
          .from("meetings")
          .select("id", { count: "exact", head: true })
          .gte("meeting_date", now),
      ]);

      if (cancelled) return;

      setDashboardStats({
        schools: schools.error ? "—" : String(schools.count ?? 0),
        announcements: announcements.error
          ? "—"
          : String(announcements.count ?? 0),
        openReports: reports.error ? "—" : String(reports.count ?? 0),
        meetings: meetings.error ? "—" : String(meetings.count ?? 0),
      });
    }

    void loadDashboardStats();

    return () => {
      cancelled = true;
    };
  }, [activePage]);

  function choosePage(name: PageName) {
    setActivePage(name);
  }

  return (
    <main className="hub">
      <>
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-emblem">P</div>
            <div>
              <div className="brand-name">PATRIOTISM</div>
              <div className="brand-subtitle">SCHOOL HUB</div>
            </div>
          </div>

          <div className="workspace-label">WORKSPACE</div>
          <div className="workspace">
            <div className="workspace-icon">UG</div>
            <div className="workspace-copy">
              <strong>National Coordination</strong>
              <span>Republic of Uganda</span>
            </div>
          </div>

          <div className="nav-label">MAIN MENU</div>
          <nav className="navigation" aria-label="Main navigation">
            {navigation.map((item) => (
              <button
                type="button"
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                key={item.name}
                onClick={() => choosePage(item.name)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="help-card">
              <div className="help-symbol">✳</div>
              <strong>Working together</strong>
              <p>A shared space for better coordination across schools.</p>
            </div>
            <div className="profile">
              <div className="avatar">{initials}</div>
              <div className="profile-copy">
                <strong>{name}</strong>
                <span>
                  {admin ? "National Administrator" : "School Coordinator"}
                </span>
              </div>
            </div>
          </div>
        </aside>

        <section className="main-area">
          <header className="topbar">
            <div className="breadcrumb">
              <span>Patriotism Hub</span>
              <span className="breadcrumb-slash">/</span>
              <strong>{activePage}</strong>
            </div>
            <div className="topbar-right">
              <div className="top-avatar" title={name}>
                {initials}
              </div>
            </div>
          </header>

          <div className="page-content">
            {activePage === "Overview" ? (
              <>
                <section className="welcome-row">
                  <div>
                    <div className="eyebrow">
                      NATIONAL COORDINATION PLATFORM
                    </div>
                    <h1>
                      {activePage === "Overview"
                        ? "Welcome to the Hub"
                        : activePage}
                    </h1>
                    <p className="welcome-description">
                      {activePage === "Overview"
                        ? "One connected space to coordinate patriotism programmes across Uganda's schools."
                        : `A shared workspace for ${String(activePage).toLowerCase()} and national school coordination.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => choosePage("Announcements")}
                  >
                    {admin ? "New announcement" : "Announcements"}
                  </button>
                </section>

                <section className="welcome-banner">
                  <div className="banner-content">
                    <div className="banner-tag">
                      <span className="banner-tag-dot" />A SHARED NATIONAL
                      MISSION
                    </div>
                    <h2>Connected schools. Shared purpose.</h2>
                    <p>
                      Bringing coordinators together to share information,
                      strengthen collaboration and support patriotism
                      programmes.
                    </p>
                    <button
                      type="button"
                      className="banner-button"
                      onClick={() => choosePage("Explore Uganda")}
                    >
                      Explore Uganda <span>→</span>
                    </button>
                  </div>
                  <div className="banner-art" aria-hidden="true">
                    <div className="art-orbit orbit-one" />
                    <div className="art-orbit orbit-two" />
                    <div className="art-circle">
                      <span>UG</span>
                      <div className="art-star">✦</div>
                    </div>
                    <div className="art-caption">ONE COMMUNITY</div>
                  </div>
                </section>

                <section className="section-heading">
                  <div>
                    <h2>Coordination overview</h2>
                    <p>Your programme information, organised in one place.</p>
                  </div>
                  <span className="period-label">UGANDA</span>
                </section>

                <section className="stat-grid">
                  <article className="stat-card">
                    <div className="stat-top">
                      <span className="stat-icon icon-schools">⌂</span>
                      <span className="stat-label">NETWORK</span>
                    </div>
                    <div className="stat-value">{dashboardStats.schools}</div>
                    <div className="stat-title">Registered schools</div>
                    <div className="stat-foot">Schools in the network</div>
                  </article>
                  <article className="stat-card">
                    <div className="stat-top">
                      <span className="stat-icon icon-updates">▤</span>
                      <span className="stat-label">INFORMATION</span>
                    </div>
                    <div className="stat-value">
                      {dashboardStats.announcements}
                    </div>
                    <div className="stat-title">Published announcements</div>
                    <div className="stat-foot">Updates shared with schools</div>
                  </article>
                  <article className="stat-card">
                    <div className="stat-top">
                      <span className="stat-icon icon-reports">▥</span>
                      <span className="stat-label">FOLLOW-UP</span>
                    </div>
                    <div className="stat-value">
                      {dashboardStats.openReports}
                    </div>
                    <div className="stat-title">Open school issues</div>
                    <div className="stat-foot">
                      Reports currently marked open
                    </div>
                  </article>
                  <article className="stat-card">
                    <div className="stat-top">
                      <span className="stat-icon icon-meetings">▦</span>
                      <span className="stat-label">SCHEDULING</span>
                    </div>
                    <div className="stat-value">{dashboardStats.meetings}</div>
                    <div className="stat-title">Upcoming meetings</div>
                    <div className="stat-foot">Meetings yet to start</div>
                  </article>
                </section>

                <div className="content-grid">
                  <section className="panel activity-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Programme centre</h2>
                        <p>Tools for coordinating activities</p>
                      </div>
                    </div>

                    <div className="activity-list">
                      {activities.map((item) => (
                        <button
                          type="button"
                          className="activity-item"
                          key={item.title}
                          onClick={() => choosePage(item.page)}
                        >
                          <div className="activity-avatar">{item.initials}</div>
                          <div className="activity-copy">
                            <strong>{item.title}</strong>
                            <span>{item.detail}</span>
                          </div>
                          <span className="activity-arrow">→</span>
                        </button>
                      ))}
                    </div>

                    <div className="coordination-note">
                      <span className="note-icon">✧</span>
                      <div>
                        <strong>Designed for collaboration</strong>
                        <p>
                          Share ideas, raise challenges and coordinate action
                          across the school network.
                        </p>
                      </div>
                    </div>
                  </section>
                </div>

                <footer className="footer">
                  <span>Patriotism School Hub</span>
                  <span>For God and My Country</span>
                </footer>
              </>
            ) : (
              <section
                className={`module-page ${activePage === "Explore Uganda" ? "explore-module" : "standard-module"}`}
              >
                {activePage === "Explore Uganda" && <ExploreUganda />}
                {activePage === "Announcements" && <AnnouncementsPanel />}
                {activePage === "Discussions" && <DiscussionsPanel />}
                {activePage === "School reports" && <SchoolReportsPanel />}
                {activePage === "Meetings" && <MeetingsPanel />}
                {activePage === "Schools" && <SchoolsPanel />}
                {activePage === "Administration" && <AdministrationPanel />}
              </section>
            )}
          </div>
        </section>
      </>
    </main>
  );
}
