import axios from "axios";
import { Redirect } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  // check health of backend API

  useEffect(() => {
    axios
      .get("http://10.0.2.2:5000/health") // adjust URL for emulator/device as needed
      .then((response) => {
        console.log("API is healthy:", response.data);
      })
      .catch((error) => {
        console.error("API health check failed:", error);
      });
  }, []);

  return <Redirect href="/(auth)/login" />;
}
