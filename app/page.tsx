"use client";

import { openDB } from "@/utils/database";
import { useEffect } from "react";

const page = () => {
  useEffect(() => {
    let db: IDBDatabase | null;
    openDB(
      (res) => {
        db = res;
        console.log(res);
      },
      (err) => console.error(err),
    );

    return () => {
      db?.close();
    };
  }, []);

  console.log("render");

  return <div>page</div>;
};

export default page;
