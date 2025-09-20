import { useState, useEffect } from 'react';
import { Button } from "/components/ui/button";
import { Input } from "/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "/components/ui/card";
import { Label } from "/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "/components/ui/select";
import { ChevronLeft, ChevronRight, UserPlus, Calendar, Users, UserCheck } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  position: string;
}

interface AttendanceRecord {
  employeeId: string;
  date: string;
  status: 'present' | 'absent' | 'leave';
}

const AttendanceFinder = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [newEmployeeName, setNewEmployeeName] = useState('');
  const [newEmployeePosition, setNewEmployeePosition] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'admin' | 'employee'>('admin');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedEmployees = localStorage.getItem('attendanceEmployees');
    const savedAttendance = localStorage.getItem('attendanceRecords');
    
    if (savedEmployees) {
      setEmployees(JSON.parse(savedEmployees));
    }
    
    if (savedAttendance) {
      setAttendance(JSON.parse(savedAttendance));
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('attendanceEmployees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('attendanceRecords', JSON.stringify(attendance));
  }, [attendance]);

  const addEmployee = () => {
    if (newEmployeeName.trim() && newEmployeePosition.trim()) {
      const newEmployee: Employee = {
        id: Date.now().toString(),
        name: newEmployeeName.trim(),
        position: newEmployeePosition.trim()
      };
      setEmployees([...employees, newEmployee]);
      setNewEmployeeName('');
      setNewEmployeePosition('');
    }
  };

  const markAttendance = (employeeId: string, status: 'present' | 'absent' | 'leave') => {
    const existingRecordIndex = attendance.findIndex(
      record => record.employeeId === employeeId && record.date === selectedDate
    );

    if (existingRecordIndex > -1) {
      // Update existing record
      const updatedAttendance = [...attendance];
      updatedAttendance[existingRecordIndex] = { ...updatedAttendance[existingRecordIndex], status };
      setAttendance(updatedAttendance);
    } else {
      // Add new record
      setAttendance([...attendance, { employeeId, date: selectedDate, status }]);
    }
  };

  const getAttendanceStatus = (employeeId: string, date: string) => {
    const record = attendance.find(
      record => record.employeeId === employeeId && record.date === date
    );
    return record ? record.status : null;
  };

  const navigateDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate.toISOString().split('T')[0]);
  };

  const getEmployeeAttendanceSummary = (employeeId: string) => {
    const employeeRecords = attendance.filter(record => record.employeeId === employeeId);
    const presentCount = employeeRecords.filter(record => record.status === 'present').length;
    const absentCount = employeeRecords.filter(record => record.status === 'absent').length;
    const leaveCount = employeeRecords.filter(record => record.status === 'leave').length;
    
    return { present: presentCount, absent: absentCount, leave: leaveCount, total: employeeRecords.length };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Attendance Finder</h1>
          <p className="text-muted-foreground">By Shivam Singh</p>
        </header>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-6">
          <div className="flex bg-muted rounded-lg p-1">
            <Button
              variant={viewMode === 'admin' ? 'default' : 'ghost'}
              onClick={() => setViewMode('admin')}
              className="px-4 py-2"
            >
              <Users className="w-4 h-4 mr-2" />
              Admin View
            </Button>
            <Button
              variant={viewMode === 'employee' ? 'default' : 'ghost'}
              onClick={() => setViewMode('employee')}
              className="px-4 py-2"
            >
              <UserCheck className="w-4 h-4 mr-2" />
              Employee View
            </Button>
          </div>
        </div>

        {viewMode === 'admin' ? (
          <div className="space-y-6">
            {/* Add Employee Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <UserPlus className="w-5 h-5 mr-2" />
                  Add New Employee
                </CardTitle>
                <CardDescription>Add employees to track their attendance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label htmlFor="employeeName">Employee Name</Label>
                    <Input
                      id="employeeName"
                      value={newEmployeeName}
                      onChange={(e) => setNewEmployeeName(e.target.value)}
                      placeholder="Enter employee name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="employeePosition">Position</Label>
                    <Input
                      id="employeePosition"
                      value={newEmployeePosition}
                      onChange={(e) => setNewEmployeePosition(e.target.value)}
                      placeholder="Enter position"
                    />
                  </div>
                </div>
                <Button onClick={addEmployee} disabled={!newEmployeeName.trim() || !newEmployeePosition.trim()}>
                  Add Employee
                </Button>
              </CardContent>
            </Card>

            {/* Attendance Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Mark Attendance - {formatDate(selectedDate)}
                </CardTitle>
                <CardDescription>Mark attendance for selected date</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Date Navigation */}
                <div className="flex items-center justify-center mb-6">
                  <Button variant="outline" size="icon" onClick={() => navigateDate(-1)}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="mx-4 w-40"
                  />
                  <Button variant="outline" size="icon" onClick={() => navigateDate(1)}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>

                {/* Attendance Table */}
                {employees.length === 0 ? (
                  <div className="text-center text-muted-foreground py/Users/vaibhavthakur/Downloads/zip/archive.zip-8">
                    No employees added yet. Please add employees to track attendance.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-3">Employee Name</th>
                          <th className="text-left p-3">Position</th>
                          <th className="text-center p-3">Status</th>
                          <th className="text-center p-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employees.map((employee) => {
                          const currentStatus = getAttendanceStatus(employee.id, selectedDate);
                          return (
                            <tr key={employee.id} className="border-b hover:bg-muted/50">
                              <td className="p-3">{employee.name}</td>
                              <td className="p-3">{employee.position}</td>
                              <td className="p-3 text-center">
                                {currentStatus && (
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    currentStatus === 'present' ? 'bg-green-100 text-green-800' :
                                    currentStatus === 'absent' ? 'bg-red-100 text-red-800' :
                                    'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
                                  </span>
                                )}
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex justify-center space-x-2">
                                  <Button
                                    variant={currentStatus === 'present' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => markAttendance(employee.id, 'present')}
                                  >
                                    Present
                                  </Button>
                                  <Button
                                    variant={currentStatus === 'absent' ? 'destructive' : 'outline'}
                                    size="sm"
                                    onClick={() => markAttendance(employee.id, 'absent')}
                                  >
                                    Absent
                                  </Button>
                                  <Button
                                    variant={currentStatus === 'leave' ? 'secondary' : 'outline'}
                                    size="sm"
                                    onClick={() => markAttendance(employee.id, 'leave')}
                                  >
                                    Leave
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Employee View */
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>View Your Attendance</CardTitle>
                <CardDescription>Select your name to view attendance records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Label htmlFor="employeeSelect">Select Employee</Label>
                  <Select onValueChange={(value) => setSelectedEmployee(employees.find(emp => emp.id === value) || null)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose your name" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee.id} value={employee.id}>
                          {employee.name} - {employee.position}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedEmployee && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">
                      Attendance Summary for {selectedEmployee.name}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {getEmployeeAttendanceSummary(selectedEmployee.id).present}
                          </div>
                          <div className="text-sm text-muted-foreground">Present Days</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-red-600">
                            {getEmployeeAttendanceSummary(selectedEmployee.id).absent}
                          </div>
                          <div className="text-sm text-muted-foreground">Absent Days</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-yellow-600">
                            {getEmployeeAttendanceSummary(selectedEmployee.id).leave}
                          </div>
                          <div className="text-sm text-muted-foreground">Leave Days</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-primary">
                            {getEmployeeAttendanceSummary(selectedEmployee.id).total}
                          </div>
                          <div className="text-sm text-muted-foreground">Total Records</div>
                        </CardContent>
                      </Card>
                    </div>

                    <h4 className="text-md font-semibold mb-3">Recent Attendance</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">Date</th>
                            <th className="text-center p-2">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendance
                            .filter(record => record.employeeId === selectedEmployee.id)
                            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                            .slice(0, 10)
                            .map((record) => (
                              <tr key={`${record.employeeId}-${record.date}`} className="border-b">
                                <td className="p-2">{formatDate(record.date)}</td>
                                <td className="p-2 text-center">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    record.status === 'present' ? 'bg-green-100 text-green-800' :
                                    record.status === 'absent' ? 'bg-red-100 text-red-800' :
                                    'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                  </span>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceFinder;
