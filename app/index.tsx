// main index.tsx
import axios from "axios";
import { Redirect } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  // check health of backend API
let node_env = "dev";

let prodUrl = "https://medical-lms-backend-77c2.onrender.com/health";
let DevUrl = "http://192.168.18.105:5000/health";

 const BASE_URL = node_env === "dev" ? DevUrl : prodUrl;
  useEffect(() => {
    axios
      .get(BASE_URL) // adjust URL for emulator/device as needed
      .then((response) => {
        console.log("API is healthy:", response.data);
      })
      .catch((error) => {
        console.error("API health check failed:", error);
      });
  }, []);

  return <Redirect href="/(auth)/login" />;
}
