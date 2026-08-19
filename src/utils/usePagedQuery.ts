import { keepPreviousData, useQuery } from "@tanstack/react-query";
import axiosInstance from "../lib/axiosInstance";

interface UsePagedQueryProps {
  queryKey: any;
  url: string;
  page?: number;
  limit?: number;
  search?: string;
  noLimit?: boolean | null;
  extraParams?: Record<string, any>;
  enabled?: boolean;
}
export const PAGE_SIZE = 25;
export const usePagedQuery = ({
  queryKey,
  url,
  page,
  limit,
  search,
  noLimit = null,
  extraParams = {},
  enabled = true,
}: UsePagedQueryProps) => {
  return useQuery({
    queryKey: [
      queryKey,
      {
        page,
        limit,
        search,
        noLimit,
        ...extraParams,
      },
    ],
    queryFn: async () => {
      const res = await axiosInstance.get(url, {
        params: {
          pagination_page: page,
          pagination_limit: limit,
          noLimit: noLimit,
          search,
          ...extraParams,
        },
      });
      return res.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,

    placeholderData: keepPreviousData,
    // keepPreviousData: true,
  });
};
