import React from "react";
import ExploreProject from "../shared/ExploreProjects";
import CreateProject from "./CreateProject";
import Myproject from "./MyProjects";
import FindMentors from "./FindMentors";
import StudentHome from "./StudentDashboard";
import MyProfile from "../shared/Myprofile";
import Messages from "../shared/Messages";
import PulseFeed from "../shared/PulseFeed";
import PulsePostDetail from "../shared/PulsePostDetail";

const StudentDashboard_main = ({ activeTab }) => {
  return (
    <>
      {/* 'home' matches the base /dashboard URL */}
      {activeTab === "home" && <StudentHome />}

      {/* These match the end of your URLs: /dashboard/project, /dashboard/explore */}
      {activeTab === "project" && <Myproject />}
      {activeTab === "explore" && <ExploreProject />}
      {activeTab === "create" && <CreateProject />}
      {activeTab === "mentors" && <FindMentors />}
      {activeTab === "myprofile" && <MyProfile />}
      {activeTab === "messages" && <Messages />}
      {activeTab === "pulse" && <PulseFeed />}

      {/* Dynamic matching for the deep-link thread view */}
      {activeTab?.startsWith("pulse/") && <PulsePostDetail />}
    </>
  );
};

export default StudentDashboard_main;
