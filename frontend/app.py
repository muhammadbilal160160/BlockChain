import streamlit as st
import requests
import json
from datetime import datetime

# Backend API URL
API_URL = "http://localhost:5000/api"

st.set_page_config(
    page_title="Blockchain Attendance System",
    page_icon="🎓",
    layout="wide"
)

# Sidebar Navigation
st.sidebar.title("🎓 Blockchain Attendance System")
page = st.sidebar.radio(
    "Navigation",
    ["🏠 Home", "🏢 Departments", "🎓 Classes", "👨‍🎓 Students", "📋 Attendance", "🔍 Blockchain Explorer", "📊 Validation"]
)

# Helper Functions
def make_request(method, endpoint, data=None):
    try:
        url = f"{API_URL}{endpoint}"
        if method == "GET":
            response = requests.get(url)
        elif method == "POST":
            response = requests.post(url, json=data)
        elif method == "PUT":
            response = requests.put(url, json=data)
        elif method == "DELETE":
            response = requests.delete(url)
        
        if response.status_code == 200:
            return response.json()
        else:
            st.error(f"Error: {response.json().get('error', 'Unknown error')}")
            return None
    except Exception as e:
        st.error(f"Connection error: {str(e)}")
        return None

# HOME PAGE
if page == "🏠 Home":
    st.title("🎓 Blockchain-Based Attendance Management System")
    st.markdown("""
    ## Welcome to the Advanced Multi-Layered Blockchain Attendance System
    
    ### 🔗 Three-Layer Blockchain Architecture:
    - **Layer 1**: Department Blockchain (Independent chains)
    - **Layer 2**: Class Blockchain (Child of Department)
    - **Layer 3**: Student Blockchain (Child of Class)
    
    ### ✨ Features:
    - ✅ SHA-256 Hashing
    - ✅ Proof of Work (4 leading zeros)
    - ✅ Cascading Deletion Protection
    - ✅ Complete CRUD Operations
    - ✅ Immutable Blockchain Records
    - ✅ Real-time Validation
    
    ### 📊 Quick Stats:
    """)
    
    col1, col2, col3 = st.columns(3)
    
    depts = make_request("GET", "/departments")
    classes = make_request("GET", "/classes")
    students = make_request("GET", "/students")
    
    with col1:
        st.metric("Departments", len(depts) if depts else 0)
    with col2:
        st.metric("Classes", len(classes) if classes else 0)
    with col3:
        st.metric("Students", len(students) if students else 0)

# DEPARTMENTS PAGE
elif page == "🏢 Departments":
    st.title("🏢 Department Management")
    
    tab1, tab2, tab3 = st.tabs(["📋 View Departments", "➕ Add Department", "🔍 Search"])
    
    with tab1:
        st.subheader("All Departments")
        depts = make_request("GET", "/departments")
        
        if depts:
            for dept in depts:
                with st.expander(f"🏢 {dept['name']} (ID: {dept['id']})"):
                    col1, col2, col3 = st.columns(3)
                    
                    with col1:
                        new_name = st.text_input("Department Name", dept['name'], key=f"dept_{dept['id']}")
                        if st.button("Update", key=f"update_{dept['id']}"):
                            result = make_request("PUT", f"/departments/{dept['id']}", {"name": new_name})
                            if result:
                                st.success("Department updated!")
                                st.rerun()
                    
                    with col2:
                        if st.button("🔍 Validate Chain", key=f"validate_{dept['id']}"):
                            validation = make_request("GET", f"/departments/{dept['id']}/validate")
                            if validation:
                                if validation['valid']:
                                    st.success("✅ Chain is valid!")
                                else:
                                    st.error("❌ Chain is invalid!")
                    
                    with col3:
                        if st.button("🗑️ Delete", key=f"delete_{dept['id']}"):
                            result = make_request("DELETE", f"/departments/{dept['id']}")
                            if result:
                                st.success("Department deleted!")
                                st.rerun()
        else:
            st.info("No departments found. Add one to get started!")
    
    with tab2:
        st.subheader("Add New Department")
        dept_id = st.text_input("Department ID", f"dept_{datetime.now().strftime('%Y%m%d%H%M%S')}")
        dept_name = st.text_input("Department Name")
        
        if st.button("Create Department"):
            if dept_id and dept_name:
                result = make_request("POST", "/departments", {"id": dept_id, "name": dept_name})
                if result:
                    st.success("Department created successfully!")
                    st.rerun()
            else:
                st.warning("Please fill all fields")
    
    with tab3:
        st.subheader("Search Departments")
        search_query = st.text_input("Search by name")
        if search_query:
            results = make_request("GET", f"/search/departments/{search_query}")
            if results:
                for dept in results:
                    st.write(f"🏢 {dept['name']} (ID: {dept['id']})")

# CLASSES PAGE
elif page == "🎓 Classes":
    st.title("🎓 Class Management")
    
    tab1, tab2, tab3 = st.tabs(["📋 View Classes", "➕ Add Class", "🔍 Search"])
    
    with tab1:
        st.subheader("All Classes")
        classes = make_request("GET", "/classes")
        
        if classes:
            for cls in classes:
                with st.expander(f"🎓 {cls['name']} (ID: {cls['id']})"):
                    st.write(f"**Department ID**: {cls['departmentId']}")
                    
                    col1, col2, col3 = st.columns(3)
                    
                    with col1:
                        new_name = st.text_input("Class Name", cls['name'], key=f"class_{cls['id']}")
                        if st.button("Update", key=f"update_class_{cls['id']}"):
                            result = make_request("PUT", f"/classes/{cls['id']}", {"name": new_name})
                            if result:
                                st.success("Class updated!")
                                st.rerun()
                    
                    with col2:
                        if st.button("🔍 Validate Chain", key=f"validate_class_{cls['id']}"):
                            validation = make_request("GET", f"/classes/{cls['id']}/validate")
                            if validation:
                                if validation['valid']:
                                    st.success("✅ Chain is valid!")
                                else:
                                    st.error("❌ Chain is invalid!")
                    
                    with col3:
                        if st.button("🗑️ Delete", key=f"delete_class_{cls['id']}"):
                            result = make_request("DELETE", f"/classes/{cls['id']}")
                            if result:
                                st.success("Class deleted!")
                                st.rerun()
        else:
            st.info("No classes found. Add one to get started!")
    
    with tab2:
        st.subheader("Add New Class")
        depts = make_request("GET", "/departments")
        
        if depts:
            class_id = st.text_input("Class ID", f"class_{datetime.now().strftime('%Y%m%d%H%M%S')}")
            class_name = st.text_input("Class Name")
            dept_id = st.selectbox("Select Department", [d['id'] for d in depts], format_func=lambda x: next((d['name'] for d in depts if d['id'] == x), x))
            
            if st.button("Create Class"):
                if class_id and class_name and dept_id:
                    result = make_request("POST", "/classes", {
                        "id": class_id,
                        "name": class_name,
                        "departmentId": dept_id
                    })
                    if result:
                        st.success("Class created successfully!")
                        st.rerun()
                else:
                    st.warning("Please fill all fields")
        else:
            st.warning("Please create a department first!")
    
    with tab3:
        st.subheader("Search Classes")
        search_query = st.text_input("Search by name")
        if search_query:
            results = make_request("GET", f"/search/classes/{search_query}")
            if results:
                for cls in results:
                    st.write(f"🎓 {cls['name']} (ID: {cls['id']})")

# STUDENTS PAGE
elif page == "👨‍🎓 Students":
    st.title("👨‍🎓 Student Management")
    
    tab1, tab2, tab3 = st.tabs(["📋 View Students", "➕ Add Student", "🔍 Search"])
    
    with tab1:
        st.subheader("All Students")
        students = make_request("GET", "/students")
        
        if students:
            for student in students:
                with st.expander(f"👨‍🎓 {student['name']} - {student['rollNo']}"):
                    st.write(f"**Department**: {student['departmentId']}")
                    st.write(f"**Class**: {student['classId']}")
                    
                    col1, col2, col3 = st.columns(3)
                    
                    with col1:
                        new_name = st.text_input("Name", student['name'], key=f"student_name_{student['id']}")
                        new_roll = st.text_input("Roll No", student['rollNo'], key=f"student_roll_{student['id']}")
                        if st.button("Update", key=f"update_student_{student['id']}"):
                            result = make_request("PUT", f"/students/{student['id']}", {
                                "name": new_name,
                                "rollNo": new_roll
                            })
                            if result:
                                st.success("Student updated!")
                                st.rerun()
                    
                    with col2:
                        if st.button("📊 View Blockchain", key=f"chain_{student['id']}"):
                            chain_data = make_request("GET", f"/students/{student['id']}/chain")
                            if chain_data:
                                st.json(chain_data['chain'])
                    
                    with col3:
                        if st.button("🗑️ Delete", key=f"delete_student_{student['id']}"):
                            result = make_request("DELETE", f"/students/{student['id']}")
                            if result:
                                st.success("Student deleted!")
                                st.rerun()
        else:
            st.info("No students found. Add one to get started!")
    
    with tab2:
        st.subheader("Add New Student")
        classes = make_request("GET", "/classes")
        
        if classes:
            student_id = st.text_input("Student ID", f"student_{datetime.now().strftime('%Y%m%d%H%M%S')}")
            student_name = st.text_input("Student Name")
            roll_no = st.text_input("Roll Number")
            class_id = st.selectbox("Select Class", [c['id'] for c in classes], format_func=lambda x: next((c['name'] for c in classes if c['id'] == x), x))
            
            if class_id:
                selected_class = next((c for c in classes if c['id'] == class_id), None)
                dept_id = selected_class['departmentId'] if selected_class else None
            
            if st.button("Create Student"):
                if student_id and student_name and roll_no and class_id:
                    result = make_request("POST", "/students", {
                        "id": student_id,
                        "name": student_name,
                        "rollNo": roll_no,
                        "departmentId": dept_id,
                        "classId": class_id
                    })
                    if result:
                        st.success("Student created successfully!")
                        st.rerun()
                else:
                    st.warning("Please fill all fields")
        else:
            st.warning("Please create a class first!")
    
    with tab3:
        st.subheader("Search Students")
        search_query = st.text_input("Search by name or roll number")
        if search_query:
            results = make_request("GET", f"/search/students/{search_query}")
            if results:
                for student in results:
                    st.write(f"👨‍🎓 {student['name']} - {student['rollNo']} (ID: {student['id']})")

# ATTENDANCE PAGE
elif page == "📋 Attendance":
    st.title("📋 Attendance Management")
    
    tab1, tab2 = st.tabs(["✅ Mark Attendance", "📊 View Attendance"])
    
    with tab1:
        st.subheader("Mark Attendance")
        
        students = make_request("GET", "/students")
        
        if students:
            student_id = st.selectbox(
                "Select Student",
                [s['id'] for s in students],
                format_func=lambda x: next((f"{s['name']} - {s['rollNo']}" for s in students if s['id'] == x), x)
            )
            
            status = st.radio("Attendance Status", ["Present", "Absent", "Leave"])
            date = st.date_input("Date", datetime.now())
            
            if st.button("Mark Attendance"):
                result = make_request("POST", "/attendance", {
                    "studentId": student_id,
                    "status": status,
                    "date": date.strftime("%Y-%m-%d")
                })
                if result:
                    st.success("Attendance marked successfully!")
        else:
            st.warning("No students available. Please add students first.")
    
    with tab2:
        st.subheader("View Attendance Records")
        
        view_type = st.radio("View by", ["Student", "Class", "Date"])
        
        if view_type == "Student":
            students = make_request("GET", "/students")
            if students:
                student_id = st.selectbox(
                    "Select Student",
                    [s['id'] for s in students],
                    format_func=lambda x: next((f"{s['name']} - {s['rollNo']}" for s in students if s['id'] == x), x),
                    key="attendance_student"
                )
                
                if st.button("View Records"):
                    records = make_request("GET", f"/attendance/student/{student_id}")
                    if records:
                        for record in records:
                            st.write(f"**Date**: {record['transactions']['date']} - **Status**: {record['transactions']['status']}")
                            with st.expander("Block Details"):
                                st.json(record)
        
        elif view_type == "Class":
            classes = make_request("GET", "/classes")
            if classes:
                class_id = st.selectbox(
                    "Select Class",
                    [c['id'] for c in classes],
                    format_func=lambda x: next((c['name'] for c in classes if c['id'] == x), x)
                )
                
                if st.button("View Records"):
                    records = make_request("GET", f"/attendance/class/{class_id}")
                    if records:
                        for record in records:
                            st.write(f"**Student**: {record['transactions']['studentName']} - **Date**: {record['transactions']['date']} - **Status**: {record['transactions']['status']}")
        
        elif view_type == "Date":
            date = st.date_input("Select Date", datetime.now())
            
            if st.button("View Records"):
                records = make_request("GET", f"/attendance/date/{date.strftime('%Y-%m-%d')}")
                if records:
                    for record in records:
                        st.write(f"**Student**: {record['transactions']['studentName']} - **Roll No**: {record['transactions']['rollNo']} - **Status**: {record['transactions']['status']}")

# BLOCKCHAIN EXPLORER
elif page == "🔍 Blockchain Explorer":
    st.title("🔍 Blockchain Explorer")
    
    explorer_type = st.selectbox("Select Chain Type", ["Department", "Class", "Student"])
    
    if explorer_type == "Department":
        depts = make_request("GET", "/departments")
        if depts:
            dept_id = st.selectbox("Select Department", [d['id'] for d in depts], format_func=lambda x: next((d['name'] for d in depts if d['id'] == x), x))
            
            if st.button("Explore Chain"):
                dept = make_request("GET", f"/departments/{dept_id}")
                if dept and 'chain' in dept:
                    st.subheader(f"Blockchain for {dept['name']}")
                    for block in dept['chain']['chain']:
                        with st.expander(f"Block #{block['index']} - Hash: {block['hash'][:16]}..."):
                            st.json(block)
    
    elif explorer_type == "Class":
        classes = make_request("GET", "/classes")
        if classes:
            class_id = st.selectbox("Select Class", [c['id'] for c in classes], format_func=lambda x: next((c['name'] for c in classes if c['id'] == x), x))
            
            if st.button("Explore Chain"):
                cls = make_request("GET", f"/classes/{class_id}")
                if cls and 'chain' in cls:
                    st.subheader(f"Blockchain for {cls['name']}")
                    for block in cls['chain']['chain']:
                        with st.expander(f"Block #{block['index']} - Hash: {block['hash'][:16]}..."):
                            st.json(block)
    
    elif explorer_type == "Student":
        students = make_request("GET", "/students")
        if students:
            student_id = st.selectbox("Select Student", [s['id'] for s in students], format_func=lambda x: next((f"{s['name']} - {s['rollNo']}" for s in students if s['id'] == x), x))
            
            if st.button("Explore Chain"):
                chain_data = make_request("GET", f"/students/{student_id}/chain")
                if chain_data:
                    st.subheader("Student Blockchain")
                    for block in chain_data['chain']:
                        with st.expander(f"Block #{block['index']} - Hash: {block['hash'][:16]}..."):
                            col1, col2 = st.columns(2)
                            with col1:
                                st.write(f"**Index**: {block['index']}")
                                st.write(f"**Timestamp**: {datetime.fromtimestamp(block['timestamp']/1000).strftime('%Y-%m-%d %H:%M:%S')}")
                                st.write(f"**Nonce**: {block['nonce']}")
                            with col2:
                                st.write(f"**Hash**: {block['hash'][:32]}...")
                                st.write(f"**Previous Hash**: {block['previousHash'][:32]}...")
                            st.json(block['transactions'])

# VALIDATION PAGE
elif page == "📊 Validation":
    st.title("📊 Blockchain Validation")
    
    if st.button("🔍 Validate All Chains"):
        validation = make_request("GET", "/validate/all")
        
        if validation:
            st.subheader("Department Chains")
            for dept_id, is_valid in validation['departments'].items():
                if is_valid:
                    st.success(f"✅ Department {dept_id}: Valid")
                else:
                    st.error(f"❌ Department {dept_id}: Invalid")
            
            st.subheader("Class Chains")
            for class_id, is_valid in validation['classes'].items():
                if is_valid:
                    st.success(f"✅ Class {class_id}: Valid")
                else:
                    st.error(f"❌ Class {class_id}: Invalid")
            
            st.subheader("Student Chains")
            for student_id, is_valid in validation['students'].items():
                if is_valid:
                    st.success(f"✅ Student {student_id}: Valid")
                else:
                    st.error(f"❌ Student {student_id}: Invalid")
