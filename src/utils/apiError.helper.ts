// import type { FormInstance } from "antd";
// import { showErrorMessage } from "./showErrorMessage";

// function flattenErrors(
//   obj: Record<string, any>,
//   parentKey = "",
//   result: Record<string, string> = {},
// ) {
//   Object.entries(obj).forEach(([key, value]) => {
//     const path = parentKey ? `${parentKey}.${key}` : key;

//     if (Array.isArray(value)) {
//       result[path] = value[0];
//     } else if (typeof value === "string") {
//       result[path] = value;
//     } else if (typeof value === "object" && value !== null) {
//       flattenErrors(value, path, result);
//     }
//   });

//   return result;
// }

// function formatFieldName(path: string) {
//   const parts = path.split(".");

//   const formatted = parts
//     .map((part) => {
//       if (!isNaN(Number(part))) {
//         return `Row ${Number(part) + 1}`;
//       }
//       return part.replace(/([A-Z])/g, " $1").trim();
//     })
//     .join(" > ");

//   return formatted;
// }

// interface IHandleApiErrorOptions {
//   showErrorModal?: boolean;
//   forceErrorModal?: boolean;
//   form?: FormInstance<any>;
// }

// export function handleApiError(
//   error: unknown,
//   options?: IHandleApiErrorOptions,
// ) {
//   const errorObject = (error as any)?.response?.data ?? error;
//   if (!errorObject) return;

//   const hasErrorItems = !!Object.keys(errorObject.errors ?? {}).length;

//   // Show general error modal
//   if (
//     errorObject.message &&
//     options?.showErrorModal &&
//     (!hasErrorItems || options?.forceErrorModal)
//   ) {
//     showErrorMessage(errorObject.message);
//   }

//   if (hasErrorItems && options?.form) {
//     const flatErrors = flattenErrors(errorObject.errors);

//     const formFieldNames = options.form
//       .getFieldsError()
//       .map((f) => f.name.join("."));

//     const fields: any[] = [];

//     const unmatchedErrors: string[] = [];

//     Object.entries(flatErrors).forEach(([name, message]) => {
//       const namePath = name
//         .split(".")
//         .map((part) => (isNaN(Number(part)) ? part : Number(part)));
//       const errorFieldName = formatFieldName(name);
//       if (formFieldNames.includes(name)) {
//         fields.push({
//           name: namePath,
//           errors: [message],
//         });
//       } else {
//         unmatchedErrors.push(`${errorFieldName}: ${message}`);
//       }
//     });

//     if (fields.length) {
//       options.form.setFields(fields);
//       // options.form.scrollToField(fields[0].name);
//     }

//     if (unmatchedErrors.length) {
//       showErrorMessage(unmatchedErrors.join(", "));
//     }
//   }
// }
