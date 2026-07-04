import pymysql

try:
    conn = pymysql.connect(
        host="127.0.0.1",
        user="root",
        password="root123",
        database="interview_ai"
    )

    print("Connected!")

    conn.close()

except Exception as e:
    print(e)