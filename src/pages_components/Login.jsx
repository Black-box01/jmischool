import React, { useEffect } from "react";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { useRouter } from "next/router";
import { supabase } from "../supabaseClient";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { fetchAuthRoles, isAdmin, isDev, isSecretary } from "../utils/authUtils";
// Using logo from public directory
const logo = "/logo.jpg";
import { Image } from "react-bootstrap";

export default function Login() {
  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }

  const go = (path) => {
    if (isRouterAvailable) {
      router.push(path);
    } else {
      // Fallback to window.location for cases where router is not available
      window.location.href = path;
    }
  };

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        // Admin dashboard lockdown: only admin / super_admin (developer) and
        // the secretary may enter. Teachers and other staff are signed back
        // out here — the Staff Portal (separate project) is their home.
        try {
          const email = session.user.user_metadata?.email || session.user.email;
          const roles = await fetchAuthRoles(supabase);
          const allowedAdmin = isAdmin(email, roles.adminEmails) || isDev(email, roles.devEmails);
          const allowedSecretary = !allowedAdmin && isSecretary(email, roles.secretaryEmails || []);

          if (allowedAdmin) {
            go("/home");
            return;
          }
          if (allowedSecretary) {
            go("/secretary");
            return;
          }

          await supabase.auth.signOut();
          const staffPortalUrl = process.env.NEXT_PUBLIC_STAFF_PORTAL_URL;
          toast.error(
            staffPortalUrl
              ? "Admin access only. Staff and teachers please use the Staff Portal."
              : "Admin access only. Staff and teachers will use the dedicated Staff Portal (coming soon)."
          );
        } catch (err) {
          console.error("Role check failed after sign-in:", err);
          // Fail closed: never drop an unverified user into the dashboard
          await supabase.auth.signOut();
          toast.error("Could not verify your role. Please check your internet connection and try again.");
        }
      }
      // Don't redirect on SIGNED_OUT to avoid infinite loop on login page
    });

    // Cleanup subscription on unmount
    return () => {
      if (typeof authListener === 'function') {
        authListener(); // Call the function to unsubscribe
      }
    };
  }, [router]); // Add router to dependency array

  return (
    <div>
      <ToastContainer />
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '5px', boxShadow: '10px 12px 10px rgba(0,0,0,0.1)', margin: '5% auto', flex: 1, width: '25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Image src={logo} alt="logo" width="100" height="100" />
          <h2>Jeshurun Montessori International School</h2>
          <h5 style={{ color: '#4e9f38', marginTop: 4 }}>Admin Dashboard</h5>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>
            Access is restricted to administrators, the school secretary and developers.
          </p>
        </div>
        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          theme="dark"
          providers={["google"]}
        />
      </div>
    </div>
  )
}
