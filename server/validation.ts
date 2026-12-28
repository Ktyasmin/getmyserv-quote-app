export const CATEGORIES = ["Cleaning","Plumbing","Electrical","Painting","Moving","AC Repair","Other"] as const;
export type RequestInput = {title?:unknown;category?:unknown;budgetAed?:unknown;city?:unknown;name?:unknown;email?:unknown;phone?:unknown;details?:unknown};
export function validateRequest(input: RequestInput) {
  const errors: Record<string,string> = {};
  const str = (v:unknown)=> typeof v==="string"?v.trim():"";
  const title=str(input.title), category=str(input.category), city=str(input.city), name=str(input.name), email=str(input.email), phone=str(input.phone), details=str(input.details);
  const budgetAed = Number(input.budgetAed);
  if (title.length<3) errors.title="Title must be at least 3 characters";
  if (!(CATEGORIES as readonly string[]).includes(category)) errors.category="Choose a valid category";
  if (!Number.isFinite(budgetAed)||budgetAed<=0) errors.budgetAed="Budget must be more than 0 AED";
  if (city.length<2) errors.city="City is required";
  if (name.length<2) errors.name="Name is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email="Enter a valid email";
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) errors.phone="Enter a valid phone number";
  return { errors, value:{title,category,budgetAed:Math.round(budgetAed),city,name,email,phone,details} };
}
export function validateQuote(input:{providerName?:unknown;priceAed?:unknown;message?:unknown}) {
  const errors:Record<string,string>={};
  const providerName=typeof input.providerName==="string"?input.providerName.trim():"";
  const message=typeof input.message==="string"?input.message.trim():"";
  const priceAed=Number(input.priceAed);
  if(providerName.length<2) errors.providerName="Provider name is required";
  if(!Number.isFinite(priceAed)||priceAed<=0) errors.priceAed="Price must be more than 0 AED";
  return {errors,value:{providerName,priceAed:Math.round(priceAed),message}};
}
