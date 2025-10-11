// WORK IN PROGRESS DATA VALIDATION REVISIT OR REMOVE LATER

// export default function enforceValidation(schema) {
//   schema.pre(['updateOne', 'findOneAndUpdate', 'updateMany'], function (next) {
//     this.setOptions({ runValidators: true });
//     next();
//   });
// }