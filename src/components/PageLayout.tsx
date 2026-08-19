/* eslint-disable no-mixed-spaces-and-tabs */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, Drawer, Input, Pagination, Radio, Table } from "antd";
import React, { useEffect, useState } from "react";
import { CiFilter } from "react-icons/ci";
import { FaAngleDown, FaAngleRight } from "react-icons/fa";
// import { RiFileExcelFill } from "react-icons/ri";
import dayjs from "dayjs";
import { BiReset } from "react-icons/bi";
import { FiRefreshCw } from "react-icons/fi";
import { HiOutlineX } from "react-icons/hi";

interface IPageLayout {
  disable_export_button?: boolean;
  disable_refresh_button?: boolean;
  displayFilter?: any;
  children?: any;
  pagination?: any;
  exportData?: any;
  title?: string;
  total_records: number;
  data: any[];
  columns: any;
  loading: boolean;
  showChildren?: boolean;
  search?: {
    search: string;
    searchData: any;
  };
  rowClassName?: (record: any, index?: number) => string;
  filters?: {
    multiple?: boolean;
    multipleSelectDropdown?: boolean;
    title: string;
    filterString: string;
    allowSearch?: boolean;
    isDateRange?: boolean;
    data: {
      component?: any;
      value?: any;
      title?: string;
    }[];
  }[];
  onFilterSearch?: (filterString: string, searchTerm: string) => void;
  refreshData?: () => void;
}

const PageLayout = ({
  // disable_export_button,
  disable_refresh_button,
  title,
  children,
  total_records,
  displayFilter,
  search,
  loading,
  columns,
  filters,
  data,
  pagination,
  // exportData,
  onFilterSearch,
  refreshData,
  rowClassName,
}: IPageLayout) => {
  const query = new URLSearchParams(window.location.search);

  const [showFilters, setShowFilters] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleFilterClick = () => {
    if (isMobile) {
      setIsMobileDrawerOpen(true);
    } else {
      setShowFilters((prevState) => {
        const newState = !prevState;
        localStorage.setItem(
          "filterBoxStatus",
          newState ? "Expanded" : "Collapsed",
        );
        return newState;
      });
    }
  };

  useEffect(() => {
    const filterBoxStatus = localStorage.getItem("filterBoxStatus");
    if (filterBoxStatus === "Expanded" && !isMobile) {
      setShowFilters(true);
    }
  }, [isMobile]);

  const initialFiltersState: any = filters?.reduce((acc: any, _, index) => {
    acc[index] = true;
    return acc;
  }, {});
  const [filterValues, setFilterValues] = useState<{ [key: string]: string }>(
    {},
  );
  const [openFilters, setOpenFilters] = useState<{ [key: number]: boolean }>(
    initialFiltersState,
  );
  const [filterSearchTerms, setFilterSearchTerms] = useState<{
    [key: string]: string;
  }>({});

  useEffect(() => {
    const initialFilterValues: any = {};

    filters?.forEach((el) => {
      if (el.isDateRange) {
        const gte = query.get(`${el.filterString}[gte]`);
        const lte = query.get(`${el.filterString}[lte]`);

        if (gte && lte) {
          initialFilterValues[el.filterString] = gte;
        }
      } else {
        const filterValue = query.get(el.filterString);

        if (filterValue) {
          initialFilterValues[el.filterString] = filterValue;
        }
      }
    });

    setFilterValues(initialFilterValues);
  }, []);

  const toggleFilter = (index: number) => {
    setOpenFilters((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleFilterSearch = (filterString: string, searchTerm: string) => {
    setFilterSearchTerms((prev) => ({
      ...prev,
      [filterString]: searchTerm,
    }));

    if (onFilterSearch) {
      onFilterSearch(filterString, searchTerm);
    }
  };

  // const handleExport = () => {
  //   exportData();
  //   return;
  // };

  const FilterContent = () => (
    <div className=" flex flex-col">
      <div className="flex items-center justify-between font-semibold text-sm sticky top-0 bg-linear-to-r from-amber-50 to-yellow-50 border-b border-amber-200 backdrop-blur-md z-10 p-4 rounded-t-md">
        <span className="text-gray-800 font-bold text-base flex items-center gap-2">
          <CiFilter className="text-amber-600 text-xl" />
          Filters
        </span>
        <div
          onClick={() => {
            query.delete("search");
            setFilterValues({});
            displayFilter("", "", true);
          }}
          className="group border border-red-300 hover:border-red-400 px-3 py-1.5 justify-center flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md rounded-md text-xs bg-white hover:bg-red-50 "
        >
          <BiReset className="text-red-500 group-hover:text-red-600 transition-colors text-sm" />
          <span className="font-medium text-red-500 group-hover:text-red-600 transition-colors">
            Clear All
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filters &&
          filters?.length !== 0 &&
          filters.map((el, j) => (
            <React.Fragment key={j}>
              <div
                onClick={() => toggleFilter(j)}
                className="bg-linear-to-r  from-amber-50 to-yellow-50
hover:from-amber-100 hover:to-yellow-100
 px-4 py-3 rounded-md border border-amber-200  hover:border-amber-200 font-medium text-sm flex items-center gap-3 cursor-pointer transition-all duration-200"
              >
                <div className="text-amber-600 transition-transform duration-200 text-base">
                  {openFilters[j] ? <FaAngleDown /> : <FaAngleRight />}
                </div>
                <span className="font-semibold text-gray-700 flex-1">
                  {el.title}
                </span>
              </div>

              <div
                className={`space-y-0 pl-2 transition-all duration-300 ${
                  openFilters[j] ? "block" : "hidden"
                }`}
              >
                {el.allowSearch && (
                  <div className="px-2 py-2">
                    <Input
                      placeholder={`Search ${el.title}...`}
                      value={filterSearchTerms[el.filterString] || ""}
                      onChange={(e) =>
                        handleFilterSearch(el.filterString, e.target.value)
                      }
                      className="w-full text-sm rounded-md"
                      size="large"
                      allowClear
                    />
                  </div>
                )}
                {/* <div className="max-h-[40vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  {el.multipleSelectDropdown ? (
                    <div className="p-2">
                      {el.filterString === "tags" && (
                        <div className="mb-3 p-3 bg-linear-to-br from-gray-50 to-gray-100 rounded-md border border-gray-200">
                          <Radio.Group
                            value={
                              query.get("allMatch") === "true" ? "exact" : "any"
                            }
                            onChange={(e) => {
                              if (e.target.value === "exact") {
                                query.set("allMatch", "true");
                              } else {
                                query.delete("allMatch");
                              }
                              displayFilter(query.toString());
                            }}
                            className="flex flex-col gap-2"
                          >
                            <Radio
                              value="any"
                              className="text-sm text-gray-700 font-medium"
                            >
                              Any Match
                            </Radio>
                            <Radio
                              value="exact"
                              className="text-sm text-gray-700 font-medium"
                            >
                              Exact Match
                            </Radio>
                          </Radio.Group>
                        </div>
                      )}

                      <Select
                        mode="multiple"
                        allowClear
                        placeholder={`Select ${el.title}`}
                        value={
                          filterValues[el.filterString]
                            ? filterValues[el.filterString].split(",")
                            : []
                        }
                        onChange={(values: string[]) => {
                          if (values.length === 0) {
                            query.delete(el.filterString);
                            setFilterValues((prev) => ({
                              ...prev,
                              [el.filterString]: "",
                            }));
                          } else {
                            query.set(el.filterString, values.join(","));
                            setFilterValues((prev) => ({
                              ...prev,
                              [el.filterString]: values.join(","),
                            }));
                          }
                          displayFilter(query.toString());
                        }}
                        className="w-full"
                        size="large"
                        maxTagCount="responsive"
                        options={el.data
                          .filter((item) => item.value !== "")
                          .map((item) => ({
                            label: item.title,
                            value: item.value,
                          }))}
                      />
                    </div>
                  ) : (
                    el.data?.map((filter, i) => {
                      const currentValues = filterValues[el.filterString]
                        ? filterValues[el.filterString].split(",")
                        : [];

                      const isAllOption = filter.value === "";

                      return (
                        <div key={i} className="ml-1">
                          {filter.component ? (
                            filter.component
                          ) : (
                            <div
                              className="flex items-center gap-3 cursor-pointer p-2.5 rounded-md hover:bg-amber-50 transition-all duration-150 group active:bg-amber-100"
                              onClick={() => {
                                let updatedValues: string[] = [];

                                if (isAllOption) {
                                  query.delete(el.filterString);
                                  setFilterValues((prev) => ({
                                    ...prev,
                                    [el.filterString]: "",
                                  }));
                                  displayFilter(query.toString());
                                  return;
                                }

                                const isAlreadySelected =
                                  currentValues.includes(filter.value);

                                if (isAlreadySelected) {
                                  updatedValues = currentValues.filter(
                                    (v) => v !== filter.value
                                  );
                                } else {
                                  updatedValues = [
                                    ...currentValues,
                                    filter.value,
                                  ].filter((v) => v !== "");
                                }

                                if (updatedValues.length === 0) {
                                  query.delete(el.filterString);
                                } else {
                                  query.set(
                                    el.filterString,
                                    updatedValues.join(",")
                                  );
                                }

                                setFilterValues((prev) => ({
                                  ...prev,
                                  [el.filterString]: updatedValues.join(","),
                                }));

                                displayFilter(query.toString());
                              }}
                            >
                              <Checkbox
                                checked={
                                  isAllOption
                                    ? !filterValues[el.filterString]
                                    : currentValues.includes(filter.value)
                                }
                              />
                              <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors font-medium">
                                {filter.title}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div> */}
                <div className="max-h-[40vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 p-2">
                  {/* <Radio.Group
                    value={filterValues[el.filterString] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!value) {
                        query.delete(el.filterString);
                      } else {
                        query.set(el.filterString, value);
                      }
                      setFilterValues((prev) => ({
                        ...prev,
                        [el.filterString]: value,
                      }));
                      displayFilter(query.toString());
                    }}
                    className="block"
                  >
                    {el.data
                      .filter((item) =>
                        filterSearchTerms[el.filterString]
                          ? item.title
                              ?.toLowerCase()
                              .includes(
                                filterSearchTerms[el.filterString].toLowerCase()
                              )
                          : true
                      )
                      .map((option, idx) => (
                        <Radio
                          key={idx}
                          value={option.value}
                          className="p-2 rounded-md hover:bg-amber-50 transition-all duration-150 text-gray-700 font-medium"
                        >
                          {option.title}
                        </Radio>
                      ))}
                  </Radio.Group> */}
                  <Radio.Group
                    value={filterValues[el.filterString] || ""}
                    onChange={(e) => {
                      const value = e.target.value;

                      const query = new URLSearchParams(window.location.search);

                      if (el.isDateRange) {
                        query.delete(el.filterString);
                        query.delete(`${el.filterString}[gte]`);
                        query.delete(`${el.filterString}[lte]`);

                        if (value) {
                          query.set(`${el.filterString}[gte]`, value);
                          query.set(
                            `${el.filterString}[lte]`,
                            dayjs().format("YYYY-MM-DD"),
                          );
                        }
                      } else {
                        if (!value) {
                          query.delete(el.filterString);
                        } else {
                          query.set(el.filterString, value);
                        }
                      }

                      setFilterValues((prev) => ({
                        ...prev,
                        [el.filterString]: value,
                      }));
                      displayFilter(query.toString());
                    }}
                    className="flex! flex-col! gap-4 w-full"
                  >
                    {el.data
                      .filter((item) =>
                        filterSearchTerms[el.filterString] && item.title
                          ? item.title
                              .toLowerCase()
                              .includes(
                                filterSearchTerms[
                                  el.filterString
                                ].toLowerCase(),
                              )
                          : true,
                      )
                      .map((option, idx) =>
                        option.component ? (
                          <div key={idx} className="w-full">
                            {option.component}
                          </div>
                        ) : (
                          <Radio key={idx} value={option.value}>
                            {option.title}
                          </Radio>
                        ),
                      )}
                  </Radio.Group>
                </div>
              </div>
            </React.Fragment>
          ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex gap-1 flex-1 min-h-0 overflow-hidden">
        {!isMobile && filters && filters?.length > 0 && (
          <div
            className={`${
              showFilters ? "w-80 xl:w-72 opacity-100" : "w-0 opacity-0"
            }`}
          >
            <div className="h-full overflow-y-auto bg-white rounded-lg shadow-md border border-amber-200">
              <FilterContent />
            </div>
          </div>
        )}
        <Drawer
          title={null}
          placement="left"
          onClose={() => setIsMobileDrawerOpen(false)}
          open={isMobileDrawerOpen}
          width="25%"
          styles={{
            body: { padding: 0 },
            header: { display: "none" },
          }}
          closeIcon={<HiOutlineX className="text-gray-600" />}
        >
          <div className="h-full">
            <FilterContent />
          </div>
        </Drawer>
        <div
          className={`flex-1 flex w-[80%] flex-col min-h-0 transition-all duration-300 ${
            showFilters && !isMobile && filters && filters?.length > 0
              ? "lg:ml-1"
              : "ml-0"
          }`}
        >
          <div
            className={`${
              !title && (!filters || filters.length === 0)
                ? "hidden"
                : "flex flex-col sm:flex-row gap-3 sm:gap-0"
            } font-semibold text-sm justify-between items-stretch sm:items-center bg-white rounded-lg shadow border border-amber-200 p-4 sm:px-4 sm:py-3 mb-3 backdrop-blur-sm`}
          >
            <div className="flex items-center gap-3 flex-wrap">
              {filters && filters?.length !== 0 && (
                <button
                  className="p-2 bg-amber-400  hover:bg-amber-500 text-white rounded-lg cursor-pointer transition-all duration-200 border-0 group active:scale-95"
                  onClick={handleFilterClick}
                >
                  <CiFilter className="text-lg group-hover:scale-110 transition-transform" />
                </button>
              )}
              {title && (
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <h1 className="text-gray-700 font-bold text-sm sm:text-base">
                    Total records:
                  </h1>
                  <span className="px-3  p-1.5  bg-linear-to-r from-amber-100 to-yellow-100 text-amber-700 font-bold rounded-md text-sm border border-amber-200 ">
                    {total_records ?? 0}
                  </span>
                </div>
              )}
            </div>

            <div className="sm:hidden">
              {" "}
              {search && (
                <Input
                  allowClear
                  onChange={(e) => search.searchData(e.target.value)}
                  value={search?.search}
                  placeholder="Search..."
                  className="w-full sm:w-48 lg:w-64 font-normal h-9 sm:h-10 rounded-md border-amber-300 hover:border-amber-400 focus:border-amber-500 shadow-sm hover:shadow-md transition-all duration-200 text-sm"
                />
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {!disable_refresh_button && (
                <Button
                  onClick={refreshData}
                  loading={loading}
                  variant="outlined"
                  className="border-green-400! text-green-700! bg-green-100 hover:bg-green-200! rounded-lg! transition-all! duration-300! hover:shadow-sm!"
                >
                  <FiRefreshCw className="size-4 mr-2" />
                  <span className="hidden sm:inline">Refresh</span>
                </Button>
              )}
              {search && !isMobile && (
                <Input
                  allowClear
                  onChange={(e) => search.searchData(e.target.value)}
                  value={search?.search}
                  placeholder="Search..."
                  className="w-full sm:w-48  lg:w-64 font-normal h-7 sm:h-8 rounded-md  border! border-amber-400!  hover:border-amber-400! focus:ring-1! focus:border-amber-500! outline-none  transition-all duration-200 text-sm"
                />
              )}
              {children}
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0 bg-white rounded-lg  border border-amber-200 overflow-hidden">
            <div className="flex-1 overflow-auto">
              <Table
                size={isMobile ? "small" : "middle"}
                columns={columns}
                pagination={false}
                rowKey={(record: any) => record._id}
                dataSource={data}
                loading={loading}
                rowClassName={rowClassName}
                scroll={{ x: "max-content" }}
                className="h-full"
              />
            </div>
          </div>

          {pagination && (
            <div className="flex justify-end items-center shrink-0 bg-white rounded-lg shadow-md border border-amber-200 p-4 sm:px-6 mt-1 ">
              <Pagination
                defaultCurrent={1}
                showSizeChanger={false}
                total={total_records}
                pageSize={25}
                responsive={true}
                onChange={(value) => {
                  pagination(value);
                }}
                className="amber-pagination"
                // size={isMobile ? "small" : "default"}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageLayout;
