"use client";

import { openDB } from "@/utils/database";
import {
  addUser,
  delUser,
  getUser,
  updateUser,
  usersObj,
} from "@/utils/transaction";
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
        // let connection = await openDB({ name: "social_app", version: 3 });
        let connection = await openDB({
          name: "social_app_schema",
          version: 3,
        });

        if (!isMount) {
          connection?.close();

          return;
        }

        dbRef.current?.close();
        dbRef.current = connection;

        // №1:ADD
        // addUser(dbRef.current, {
        //   id: "17960616190277485",
        //   name: "Elon",
        //   age: 12,
        //   job: "Engineer",
        // });

        // №2:DELETE
        // delUser(dbRef.current, "1796061619026");

        // №3:UPDATE
        // updateUser(dbRef.current, {
        //   id: "1796061619026",
        //   name: "Adam",
        //   age: 23,
        //   job: null,
        // });

        // №4:GET
        const user = await getUser(dbRef.current, "1796061619023488fwe");
        console.log(user);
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

  // async function handleUpgrade() {
  //   try {
  //     console.log("upgrade to v4 is running");
  //     dbRef.current = await openDB({ name: "social_app", version: 4 });
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }

  // const [cnt, setCnt] = useState(1);
  // async function incrementUpgrade() {
  //   try {
  //     console.log("upgrade to v4 is running");
  //     dbRef.current = await openDB({ name: "social_app", version: cnt });
  //     setCnt((prev) => prev + 1);
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }

  return (
    <div className="p-2">
      {/* <button
        className="p-1 border bg-[#ccc] font-medium"
        onClick={handleUpgrade}
        >
        upgrade version to 4
        </button> */}

      {/* <button
        className="p-1 border bg-[#ccc] font-medium"
        onClick={incrementUpgrade}
      >
        upgrade to v+1
      </button> */}

      <button></button>
    </div>
  );
};

export default Page;
