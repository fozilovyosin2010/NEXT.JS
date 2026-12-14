export const usersObj: Iuser = {
  id: "0293#13424",
  name: "Jordan",
  age: 18,
  job: "teacher",
};

export { getUser, delUser, addUser, updateUser };
interface Iuser {
  id: string;
  name: string;
  age: number;
  job: string | null;
}

function transactionWrapper<T>(
  db: IDBDatabase,
  storeNames: string | string[],
  tMode: "readonly" | "readwrite",
  operation: (
    transaction: IDBTransaction,
    storeResult: (res: T) => void,
    storeError: (err: Error) => void,
  ) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeNames, tMode);

    let hasResult = false;
    let result: T;
    let operationErr: unknown;

    transaction.oncomplete = () => {
      if (!hasResult) {
        reject(new Error("Transaction is completed without result!"));
      } else resolve(result);
      console.log("Transaction is completed!");
    };

    transaction.onerror = () => {
      console.error("Transaction error:", transaction.error);
    };

    transaction.onabort = () => {
      reject(
        operationErr ??
          transaction.error ??
          new Error("Transaction is aborted!"),
      );
    };

    function handleResult() {
      try {
        operation(
          transaction,
          (res) => {
            result = res;
            hasResult = true;
          },
          (err) => {
            operationErr = err;

            transaction.abort();
          },
        );
      } catch (error) {
        operationErr = error;

        transaction.abort();
      }
    }

    handleResult();
  });
}

function getUser(db: IDBDatabase, id: string): Promise<Iuser | undefined> {
  return transactionWrapper(
    db,
    "users",
    "readonly",
    (transaction, storeResult) => {
      const store = transaction.objectStore("users");

      const request = store.get(id);
      request.onsuccess = () => {
        if (request.result === undefined) {
          storeResult(undefined);
        } else storeResult(request.result);
      };
    },
  );
}

function addUser(db: IDBDatabase, obj: Iuser): Promise<Pick<Iuser, "id">> {
  return transactionWrapper(
    db,
    "users",
    "readwrite",
    (transaction, storeResult, storeError) => {
      const store = transaction.objectStore("users");

      const getRequest = store.get(obj.id);
      getRequest.onsuccess = () => {
        if (getRequest.result === undefined) {
          const addRequest = store.add(obj);
          addRequest.onsuccess = () => storeResult({ id: obj.id });
        } else storeError(new Error("This user already exists!"));
      };
    },
  );
}

function delUser(db: IDBDatabase, id: string): Promise<Pick<Iuser, "id">> {
  return transactionWrapper(
    db,
    "users",
    "readwrite",
    (transaction, storeResult, storeError) => {
      const store = transaction.objectStore("users");

      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        if (getRequest.result === undefined) {
          storeError(new Error("This user is not found!"));
        } else {
          const delRequest = store.delete(id);
          delRequest.onsuccess = () => storeResult({ id: id });
        }
      };
    },
  );
}

function updateUser(db: IDBDatabase, obj: Iuser): Promise<Pick<Iuser, "id">> {
  return transactionWrapper(
    db,
    "users",
    "readwrite",
    (transaction, storeResult, storeError) => {
      const store = transaction.objectStore("users");

      const getRequest = store.get(obj.id);
      getRequest.onsuccess = () => {
        const result = getRequest.result;
        if (result === undefined) {
          storeError(new Error("User is not found!"));

          return;
        }

        const updateRequest = store.put(obj);
        updateRequest.onsuccess = () => storeResult({ id: obj.id });
      };
    },
  );
}

////////////////////////////////////////

// function createTransaction(
//   db: IDBDatabase,
//   storeNames: string[] | string,
//   mode: IDBTransactionMode,
// ) {
//   const transaction = db.transaction(storeNames, mode);

//   function getStore(storeName: string) {
//     return transaction.objectStore(storeName);
//   }

//   return { transaction, getStore };
// }

// // centralized + unique | logic for transaction-events

// function handleTransEvents(
//   transaction: IDBTransaction,
//   operationName: string,
//   handleResolve: () => void,
//   handleReject: (error: DOMException | null | Error) => void,
// ) {
//   transaction.oncomplete = () => {
//     handleResolve();
//     console.log(
//       `"${operationName}" transaction's operation(s) is/are commited!`,
//     );
//   };

//   // this event bubbles only for errors. this event also could be bypassed using event.preventDefault()
//   transaction.onerror = () => {
//     console.error(`${operationName} - transaction Error:`, transaction.error);
//   };

//   // this event bubbles for errors and manual .abort()
//   transaction.onabort = () => {
//     handleReject(
//       transaction.error ??
//         new Error(`${operationName} transaction is aborted!`),
//     );
//     console.log(`${operationName} transaction is aborted!`);
//   };
// }

// // this one only reads so readonly-mode suits it
// function getUser(db: IDBDatabase, id: string): Promise<Iuser | null> {
//   return new Promise((resolve, reject) => {
//     const transactionName = "getUser";

//     const { getStore, transaction } = createTransaction(
//       db,
//       "users",
//       "readonly",
//     );

//     const store = getStore("users");

//     let result: Iuser | null = null;

//     const request = store.get(id);
//     request.onsuccess = () => {
//       const user = request.result;
//       if (user === undefined) {
//         console.log("User not found!");

//         return;
//       }
//       result = user;
//     };

//     // u could not add this because transaction.error will cover this error
//     // request.onerror = () => {
//     //   reject(request.error);
//     // };

//     handleTransEvents(
//       transaction,
//       transactionName,
//       () => resolve(result),
//       (err) => reject(err),
//     );
//   });
// }

// function addUser(db: IDBDatabase, obj: Iuser): Promise<string> {
//   return new Promise((resolve, reject) => {
//     const transactionName = "addUser";

//     const { getStore, transaction } = createTransaction(
//       db,
//       "users",
//       "readwrite",
//     );

//     const store = getStore("users");

//     const request = store.add(obj);
//     request.onsuccess = () => {
//       console.log('the operation "adding user" is successful!');
//     };

//     handleTransEvents(
//       transaction,
//       transactionName,
//       () => resolve(`${transactionName} completed!`),
//       (err) => reject(err),
//     );
//   });
// }

// function delUser(db: IDBDatabase, id: string): Promise<string> {
//   return new Promise((resolve, reject) => {
//     const transactionName = "delUser";

//     const { getStore, transaction } = createTransaction(
//       db,
//       "users",
//       "readwrite",
//     );

//     const store = getStore("users");
//     const request = store.delete(id);

//     request.onsuccess = () => {
//       console.log('the operation "deleting user" is successful!');
//     };

//     handleTransEvents(
//       transaction,
//       transactionName,
//       () => resolve(`${transactionName} completed!`),
//       (err) => reject(err),
//     );
//   });
// }

// function updateUser(db: IDBDatabase, obj: Iuser): Promise<string> {
//   return new Promise((resolve, reject) => {
//     const transactionName = "updateUser";

//     const { getStore, transaction } = createTransaction(
//       db,
//       "users",
//       "readwrite",
//     );

//     const store = getStore("users");

//     const get_request = store.get(obj.id);
//     get_request.onsuccess = () => {
//       if (!get_request.result) {
//         console.log("updateUser: user is not found!");

//         reject("updateUser: user in not found!");
//         transaction.abort();
//         return;
//       }

//       const updateRequest = store.put(obj);
//       updateRequest.onsuccess = () => {
//         console.log("User is updated", updateRequest.result);
//       };
//       updateRequest.onerror = () => {
//         reject(updateRequest.error);
//       };
//     };

//     handleTransEvents(
//       transaction,
//       transactionName,
//       () => resolve(`${transactionName} completed!`),
//       (err) => reject(err),
//     );
//   });
// }

// export { getUser, addUser, delUser, updateUser };
