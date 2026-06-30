$ProgressPreference = 'SilentlyContinue'

$body = @{ usernameOrEmail = 'manoj@gmail.com'; password = 'manoj123' } | ConvertTo-Json
$response = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body $body
$token = $response.token
$headers = @{ Authorization = "Bearer $token" }

Write-Host "Token acquired successfully."

$score1 = @{
    testName = "Aptitude Test 1"
    score = 95.0
    maxScore = 100.0
    weightage = 20.0
} | ConvertTo-Json

$res1 = Invoke-WebRequest -Uri "http://localhost:8080/api/performance/student/1" -Method Post -Headers $headers -ContentType "application/json" -Body $score1
Write-Host "First Score Insert: $($res1.StatusCode)"

$res2 = Invoke-WebRequest -Uri "http://localhost:8080/api/performance/student/1" -Method Post -Headers $headers -ContentType "application/json" -Body $score1
Write-Host "Second Score Insert: $($res2.StatusCode)"

$drive1 = @{
    companyId = 5
    title = "Microsoft Software Engineer (SDE) Drive"
    jobDescription = "New Job Description"
    driveDate = "2026-08-20"
    minimumCgpa = 8.0
    packageAmount = 17.5
    location = "Campus Audits"
    status = "UPCOMING"
} | ConvertTo-Json

$resDrive1 = Invoke-WebRequest -Uri "http://localhost:8080/api/drives" -Method Post -Headers $headers -ContentType "application/json" -Body $drive1
Write-Host "First Drive Insert: $($resDrive1.StatusCode)"

$resDrive2 = Invoke-WebRequest -Uri "http://localhost:8080/api/drives" -Method Post -Headers $headers -ContentType "application/json" -Body $drive1
Write-Host "Second Drive Insert: $($resDrive2.StatusCode)"
