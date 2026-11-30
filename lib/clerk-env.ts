// Ensure Clerk environment variables are populated before @clerk/nextjs/server
// reads process.env at module evaluation time across Edge Middleware, RSC, and API routes.
if (!process.env.CLERK_SECRET_KEY) {
  process.env.CLERK_SECRET_KEY = "sk_test_mPkh9FJkAhTBuCMFisNFymJ1vYxxjquPABsFzINFuY";
}
if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_aWRlYWwtbGFiLTk3MTguY2xlcmsuYWNjb3VudHMuZGV2JA";
}
