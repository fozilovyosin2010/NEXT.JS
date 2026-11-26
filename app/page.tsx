"use client";

import { openDB } from "@/utils/database";
import { useEffect, useRef, useState } from "react";

// event based way
// import { useDB1 } from "@/utils/hooks/useDB";

const Page = () => {
  // event based way
  // const db = useDB1();

  // promise + event based version

  const dbRef = useRef<null | IDBDatabase>(null);

  useEffect(() => {
    let isMount = true;

    async function onFinished() {
      try {
        let connection = await openDB({ name: "social_app", version: 3 });

        if (!isMount) {
          connection?.close();

          return;
        }

        dbRef.current?.close();
        dbRef.current = connection;
      } catch (error) {
        console.error(error);
      }
    }

    onFinished();

    return () => {
      dbRef.current?.close();
      dbRef.current = null;

      isMount = false;
    };
  }, []);

  // here need to check the component's lifecycle (mounted/unMounted)
  async function handleUpgrade() {
    try {
      console.log("upgrade to v4 is running");
      dbRef.current = await openDB({ name: "social_app", version: 4 });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="p-2">
      <button
        className="p-1 border bg-[#ccc] font-medium"
        onClick={handleUpgrade}
      >
        upgrade version to 4
      </button>
    </div>
  );
};

export default Page;
