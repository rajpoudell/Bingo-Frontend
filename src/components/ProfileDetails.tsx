import {
  BankOutlined,
  CalendarOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import { Avatar, Badge, Card, Col, Row, Tag, Typography } from "antd";
import dayjs from "dayjs";
import type { StaffRole } from "../utils/roles";
import { ROLE_COLORS, ROLE_LABELS } from "../utils/roles";

const { Title, Text } = Typography;

/**
 * Shape shared by `AuthUser` (from /auth/me) and `StaffMember` (from /users).
 * `businessId` differs between the two: /auth/me populates it as
 * `{ _id, name }`, the /users list returns the raw ObjectId string.
 */
export interface ProfileData {
  _id: string;
  userId?: string;
  employeeId?: string;
  name: string;
  email: string;
  phone?: string;
  role: StaffRole;
  permissions: string[];
  businessId?: string | { _id: string; name?: string };
  position?: string;
  salary?: number;
  hireDate?: string;
  isActive?: boolean;
  isOnline?: boolean;
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

const formatDate = (value?: string) =>
  value ? dayjs(value).format("MMM D, YYYY h:mm A") : "—";

interface ProfileDetailsProps {
  user: ProfileData;
}

const ProfileDetails = ({ user }: ProfileDetailsProps) => {
  const businessName =
    typeof user.businessId === "object" ? user.businessId?.name : undefined;

  return (
    <div className="space-y-6">
      <Card variant="borderless" className="shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <Badge
            dot
            color={user.isOnline ? "green" : "#d9d9d9"}
            offset={[-8, 40]}
          >
            <Avatar size={72} className="bg-blue-500 text-2xl uppercase">
              {user.name?.charAt(0)}
            </Avatar>
          </Badge>
          <div className="flex-1">
            <Title level={4} className="!mb-1">
              {user.name}
            </Title>
            <div className="flex flex-wrap items-center gap-2">
              <Tag color={ROLE_COLORS[user.role]}>{ROLE_LABELS[user.role]}</Tag>
              <Tag color={user.isActive === false ? "default" : "success"}>
                {user.isActive === false ? "Inactive" : "Active"}
              </Tag>
              {businessName && (
                <Tag icon={<BankOutlined />}>{businessName}</Tag>
              )}
            </div>
          </div>
        </div>
      </Card>
      <br />
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card
            title="Contact Information"
            variant="borderless"
            className="h-full shadow-sm"
          >
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <MailOutlined />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <PhoneOutlined />
                <span>{user.phone ?? "—"}</span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="Employment Details"
            variant="borderless"
            className="h-full shadow-sm"
          >
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <IdcardOutlined />
                <span>User ID: {user.userId ?? "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <IdcardOutlined />
                <span>Employee ID: {user.employeeId ?? "—"}</span>
              </div>
              {user.position && (
                <div className="flex items-center gap-2 text-gray-600">
                  <span>Position: {user.position}</span>
                </div>
              )}
              {user.hireDate && (
                <div className="flex items-center gap-2 text-gray-600">
                  <CalendarOutlined />
                  <span>Hired: {formatDate(user.hireDate)}</span>
                </div>
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="Permissions"
            variant="borderless"
            className="h-full shadow-sm"
          >
            {user.permissions?.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {user.permissions.map((p) => (
                  <Tag key={p} color="geekblue">
                    {p}
                  </Tag>
                ))}
              </div>
            ) : (
              <Text type="secondary">No permissions assigned</Text>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="Notification Preferences"
            variant="borderless"
            className="h-full shadow-sm"
          >
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Email Notifications</span>
                <Tag color={user.emailNotifications ? "success" : "default"}>
                  {user.emailNotifications ? "Enabled" : "Disabled"}
                </Tag>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">SMS Notifications</span>
                <Tag color={user.smsNotifications ? "success" : "default"}>
                  {user.smsNotifications ? "Enabled" : "Disabled"}
                </Tag>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24}>
          <Card
            title="Account Activity"
            variant="borderless"
            className="shadow-sm"
          >
            <div className="flex flex-wrap gap-8 text-sm text-gray-600">
              <div>
                <Text type="secondary" className="text-xs">
                  Last Login
                </Text>
                <div>{formatDate(user.lastLoginAt)}</div>
              </div>
              <div>
                <Text type="secondary" className="text-xs">
                  Member Since
                </Text>
                <div>{formatDate(user.createdAt)}</div>
              </div>
              <div>
                <Text type="secondary" className="text-xs">
                  Last Updated
                </Text>
                <div>{formatDate(user.updatedAt)}</div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProfileDetails;
