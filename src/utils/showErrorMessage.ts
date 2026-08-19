//  import { getNextZIndex } from "./getZindex";
// import { message as antMessage, message, Modal } from "antd";
// // import { MdError } from "react-icons/md";
// // import {MdError} from "react-icons/md";
// export const showErrorMessage = (message?: string, data?: any) => {
//   if (!message) throw new Error("Message is required for showing error");
//   const modal = Modal.error({
//     zIndex: getNextZIndex() + 20000,
//     maskClosable: true,
//     closable: true,
//     centered: true,
//     icon: <MdError className="text-xl text-red-500" />,
//     cancelButtonProps: { className: "hidden" },
//     title: <p className="ml-1 text-sm">Error</p>,
//     content: (
//       <div className="space-y-3 ">
//         <p className="ml-1 text-sm">
//           {" "}
//           {message && (
//             <p className="text-sm text-gray-900  break-words">{message}</p>
//           )}
//         </p>
//         {data && (
//           <div className="border border-red-300 rounded-md bg-red-50 p-3 max-h-60 overflow-auto shadow-sm">
//             <pre className="whitespace-pre-wrap text-xs text-gray-800">
//               {JSON.stringify(data, null, 2)}
//             </pre>
//           </div>
//         )}
//       </div>
//     ),
//     okText: "Dismiss",
//     okButtonProps: {
//       className: "bg-red-500 hover:!bg-red-600 border-none text-white text-sm",
//     },
//     keyboard: true,
//   });

//   const handleKeyDown = (e: KeyboardEvent) => {
//     if (e.key === "Enter") {
//       e.preventDefault();
//       modal.destroy();
//     }
//   };

//   document.addEventListener("keydown", handleKeyDown);

//   modal.update({
//     onOk: () => {
//       document.removeEventListener("keydown", handleKeyDown);
//     },
//   });
// };
