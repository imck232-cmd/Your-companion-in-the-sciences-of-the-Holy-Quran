
import React from 'react';
import { Status } from '../types';

interface Props {
  status: Status;
}

const StatusBadge: React.FC<Props> = ({ status }) => {
  const getColors = () => {
    switch (status) {
      case "موثق جدًا":
        return "bg-green-100 text-green-800 border-green-200";
      case "موثق":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "مختلف فيه":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "غير متحقق":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getColors()}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
