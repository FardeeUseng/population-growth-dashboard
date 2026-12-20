"use client";

import { useMemo } from "react";
import { Table } from "antd";

import type { TableProps } from "antd";
import type { PopulationGrowthItem } from "./population-growth.type";

import { formatNumber } from "@/utils/formatNumber";
import { enrichPopulationData } from "@/utils/enrichPopulation";

type Props = {
  data: PopulationGrowthItem[];
};

const columns: TableProps<PopulationGrowthItem>["columns"] = [
  {
    title: "No",
    width: 100,
    align: "center",
    render: (_value, _record, index) => index + 1,
  },
  {
    title: "Year",
    dataIndex: "date",
    width: 100,
    align: "center",
  },
  {
    title: "Country",
    dataIndex: ["country", "value"],
  },
  {
    title: "Population",
    dataIndex: "value",
    width: 200,
    align: "center",
    render: (value) => formatNumber(value),
  },
  {
    title: "Growth rate",
    dataIndex: "growth_rate",
    width: 200,
    align: "center",
    render: (text: string) => {
      const num = parseFloat(text);

      const color = () => {
        if (isNaN(num)) {
          return "default";
        }

        if (num > 0) {
          return "red";
        }

        return "gray";
      };

      return <span style={{ color: color() }}>{text}</span>;
    },
  },
  {
    title: "Trend",
    dataIndex: "trend",
    width: 100,
    align: "center",
    render: (trend: string) => {
      const color = trend === "↑" ? "green" : trend === "↓" ? "red" : "gray";
      return <span style={{ color, fontWeight: "bold" }}>{trend}</span>;
    },
  },
  {
    title: "Rank",
    dataIndex: "rank",
    width: 100,
    align: "center",
    render: (rank: number) => {
      const color = () => {
        if (rank === 1) {
          return "gold";
        }

        if (rank === 2) {
          return "silver";
        }

        if (rank === 3) {
          return "#cd7f32"; // bronze
        }

        return "gray";
      };

      return <span style={{ color: color() }}>{rank}</span>;
    },
  },
];

export default function DashboardTable({ data }: Props) {
  const enrichedData = useMemo(() => {
    return enrichPopulationData(data);
  }, [data]);

  return (
    <Table<PopulationGrowthItem>
      rowKey={(record) => `${record.country.id}_${record.date}`}
      columns={columns}
      dataSource={enrichedData}
      pagination={false}
      scroll={{ y: 600 }}
    />
  );
}
