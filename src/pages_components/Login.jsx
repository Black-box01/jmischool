import React, { useEffect } from "react";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { useRouter } from "next/router";
import { supabase } from "../supabaseClient";
import logo from "../assets/logo.png";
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

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN") {
        if (isRouterAvailable) {
          router.push("/home"); // Navigate to /home after signing in
        } else {
          // Fallback to window.location for cases where router is not available
          window.location.href = "/home";
        }
      } else {
        if (isRouterAvailable) {
          router.push("/login"); // Navigate to home if signed out
        } else {
          // Fallback to window.location for cases where router is not available
          window.location.href = "/login";
        }
      }
    });

    // Cleanup subscription on unmount
    return () => {
      if (typeof authListener === 'function') {
        authListener(); // Call the function to unsubscribe
      }
    };
  }, [navigate]); // Add navigate to dependency array

  return (
    <div>
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '5px', boxShadow: '10px 12px 10px rgba(0,0,0,0.1)', margin: '5% auto', flex: 1, width: '25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Image src={logo} alt="logo" width="100" height="100" />
          <h2>Jeshurun Montessori International School Admin Panel</h2>
          {/* <h4>Login</h4> */}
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
