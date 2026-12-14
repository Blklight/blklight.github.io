import { useQuery } from "@tanstack/react-query";
import { getFollowRequests, getLoginMethods } from "./api";

export const accountKeys = {
  all: ["account"] as const,
  loginMethods: () => [...accountKeys.all, "login-methods"] as const,
  followRequests: () => [...accountKeys.all, "follow-requests"] as const,
};

export const useLoginMethods = () =>
  useQuery({ queryKey: accountKeys.loginMethods(), queryFn: getLoginMethods });

export const useFollowRequests = () =>
  useQuery({
    queryKey: accountKeys.followRequests(),
    queryFn: getFollowRequests,
  });
