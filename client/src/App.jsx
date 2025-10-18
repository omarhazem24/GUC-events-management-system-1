import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { BazaarContextProvider } from "./context/BazaarContext";
import { GymSessionsContextProvider } from "./context/GymSessionsContext";
import { TripsContextProvider } from "./context/TripsContext";
import Admin from "./pages/Admin";
import Applications from "./pages/Applications";
import Bazaars from "./pages/Bazaars";
import Conference from "./pages/conference";
import Courts from "./pages/Courts";
import ConferenceForm from "./pages/CreateConference";
import CreateWorkShop from "./pages/CreateWorkShop";
import EventOfficeDashboard from "./pages/EventOfficeDashboard";
import FetchUser from "./pages/FetchUser";
import GymSessions from "./pages/GymSessions";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Professor from "./pages/Professor";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import Trips from "./pages/Trips";
import Users from "./pages/Users";
import Vendor from "./pages/Vendor";
import ViewGymSessions from "./pages/ViewGymSessions";
import WorkshopDetails from "./pages/WorkShopDetails";
import Workshops from "./pages/Workshops";
import TADashboard from "./pages/TADashboard";
import StaffDashboard from "./pages/StaffDashboard";
import EventsManagement from "./pages/EventsManagement";
import VerifyEmail from "./pages/VerifyEmail";
import SuperUsers from "./pages/SuperUsers";
import UnverifiedUsers from "./pages/UnverifiedUsers";
import EventsPage from "./pages/EventsPage";
import MyRegisteredEvents from "./pages/MyRegisteredEvents";

// console.log("Home:", Home);
// console.log("Register:", Register);
// console.log("FetchUser:", FetchUser);
// console.log("AuthProvider:", AuthProvider);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
    {
    path: "/verify-account/token?",
    element: <VerifyEmail/>,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/fetch",
    element: <FetchUser />,
  },
  {
    path: "/bazaar",
    element: <Bazaars />,
  },
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "/getAllUsers",
    element: <Users />,
  },
  {
    path: "/unverified-users",
    element: <UnverifiedUsers />,
  },
  {
    path: "/super-users",
    element: <SuperUsers />,
  },
  {
    path: "/professor",
    element: <Professor />,
  },
  {
    path: "/createWorkShop",
    element: <CreateWorkShop />,
  },
  {
    path: "/workshop/:id",
    element: <WorkshopDetails />,
  },
  {
    path: "/trips",
    element: <Trips />,
  },
  {
    path: "/vendor",
    element: <Vendor />,
  },
  {
    path: "/gymSessions",
    element: <GymSessions />,
  },
  {
    path: "/courts",
    element: <Courts />,
  },
  {
    path: "/viewGymSessions",
    element: <ViewGymSessions />,
  },
  { 
    path: "/conferences", 
    element: <Conference /> 
  },
  { 
    path: "/conference/new", 
    element: <ConferenceForm /> 
  },
  {
    path: "/conference/:id/edit",
    element: <ConferenceForm />
  },  
  { 
    path: "/event-office-dashboard",
    element: <EventOfficeDashboard /> 
  },
  { 
    path: "/events",
    element: <EventsPage />,
  },
  { 
    path: "/events",
    element: <EventsPage />,
  },
  { 
    path: "/my-registered-events",
    element: <MyRegisteredEvents />,
  },
  { path: "/events-management", element: <EventsManagement /> },
  { path: "/getAllWorkshops", element: <Workshops /> },
  { path: "/Applications", element: <Applications /> },
  { path: "/student-dashboard", element: <StudentDashboard />,},
  { path: "/TADashboard", element: <TADashboard />,},
  { path: "/StaffDashboard", element: <StaffDashboard />},
]);

export default function App() {
  return (
    <>
      <AuthProvider>
        <TripsContextProvider>
          <BazaarContextProvider>
            <GymSessionsContextProvider>
              <RouterProvider router={router} />
            </GymSessionsContextProvider>
          </BazaarContextProvider>
        </TripsContextProvider>
      </AuthProvider>
    </>
  );
}
