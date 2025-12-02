-- CREATE PROCEDURE dbo.Userlogin
--     @StatementType      VARCHAR(50),
--     @Username           VARCHAR(200),
--     @Password           VARCHAR(500),
--     @Useragent          VARCHAR(500),
--     @Lastlogintime      VARCHAR(50),
--     @Lastattempttime    VARCHAR(50),
--     @Timep5             VARCHAR(100),
--     @Loginip            VARCHAR(100)
-- AS
-- BEGIN
--     SET NOCOUNT ON;

--     IF (@StatementType = 'Login')
--     BEGIN
--         ---------------------------------------------------------
--         -- 1. Check if user exists
--         ---------------------------------------------------------
--         IF NOT EXISTS (SELECT 1 FROM Users WHERE username = @Username)
--         BEGIN
--             SELECT
--                 0 AS userstatus,
--                 'Invalid Username' AS messge;
--             RETURN;
--         END

--         ---------------------------------------------------------
--         -- 2. Validate password
--         ---------------------------------------------------------
--         IF NOT EXISTS (
--             SELECT 1 FROM Users
--             WHERE username = @Username AND password = @Password
--         )
--         BEGIN
--             UPDATE Users
--             SET
--                 failedlogin = failedlogin + 1,
--                 currentfailedlogin = currentfailedlogin + 1,
--                 lastattempttime = @Lastattempttime,
--                 loginip = @Loginip,
--                 useragent = @Useragent
--             WHERE username = @Username;

--             SELECT
--                 0 AS userstatus,
--                 'Invalid Password' AS messge;
--             RETURN;
--         END

--         ---------------------------------------------------------
--         -- 3. Successful login → Reset failed attempts
--         ---------------------------------------------------------
--         UPDATE Users
--         SET
--             lastlogintime = @Lastlogintime,
--             lastattempttime = @Lastattempttime,
--             loginip = @Loginip,
--             useragent = @Useragent,
--             currentfailedlogin = 0
--         WHERE username = @Username;

--         ---------------------------------------------------------
--         -- 4. Return full user row
--         ---------------------------------------------------------
--         SELECT
--             id,
--             username,
--             password,
--             firstname,
--             lastname,
--             email,
--             role,
--             active,
--             admin,
--             superuser,
--             organisation_id,
--             failedlogin,
--             currentfailedlogin,
--             lastlogintime,
--             lastattempttime,
--             loginip,
--             useragent,
--             settings,
--             profile_pic,
--             profile_pic_originalfilename,
--             adminlibraryaccess,
--             fileuploaded_mobile,
--             1 AS userstatus,
--             'Login Success' AS messge
--         FROM Users
--         WHERE username = @Username;
--     END
-- END
-- GO

CREATE PROCEDURE dbo.Userlogin
    @StatementType      VARCHAR(50),
    @Username           VARCHAR(200),
    @Password           VARCHAR(500),
    @Useragent          VARCHAR(500),
    @Lastlogintime      VARCHAR(50),
    @Lastattempttime    VARCHAR(50),
    @Timep5             VARCHAR(100),
    @Loginip            VARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON

    IF (@StatementType = 'Login')
    BEGIN
        ---------------------------------------------------------
        -- 1. Check if user exists
        ---------------------------------------------------------
        IF NOT EXISTS (SELECT 1 FROM Users WHERE username = @Username)
        BEGIN
            SELECT
                0 AS userstatus,
                'Invalid Username' AS messge
            RETURN
        END

        ---------------------------------------------------------
        -- 2. Validate password
        ---------------------------------------------------------
        IF NOT EXISTS (
            SELECT 1 FROM Users
            WHERE username = @Username AND password = @Password
        )
        BEGIN
            UPDATE Users
            SET
                failedlogin = failedlogin + 1,
                currentfailedlogin = currentfailedlogin + 1,
                lastattempttime = @Lastattempttime,
                loginip = @Loginip,
                useragent = @Useragent
            WHERE username = @Username

            SELECT
                0 AS userstatus,
                'Invalid Password' AS messge
            RETURN
        END

        ---------------------------------------------------------
        -- 3. Successful login → Reset failed attempts
        ---------------------------------------------------------
        UPDATE Users
        SET
            lastlogintime = @Lastlogintime,
            lastattempttime = @Lastattempttime,
            loginip = @Loginip,
            useragent = @Useragent,
            currentfailedlogin = 0
        WHERE username = @Username

        ---------------------------------------------------------
        -- 4. Return full user row with BIT converted to strings
        ---------------------------------------------------------
        SELECT
            id,
            username,
            password,
            firstname,
            lastname,
            email,
            [role],
            CASE WHEN active = 1 THEN 'true' ELSE 'false' END AS active,
            CASE WHEN admin = 1 THEN 'true' ELSE 'false' END AS admin,
            CASE WHEN superuser = 1 THEN 'true' ELSE 'false' END AS superuser,
            organisation_id,
            failedlogin,
            currentfailedlogin,
            lastlogintime,
            lastattempttime,
            loginip,
            useragent,
            settings,
            profile_pic,
            profile_pic_originalfilename,
            CASE WHEN adminlibraryaccess = 1 THEN 'true' ELSE 'false' END AS adminlibraryaccess,
            CASE WHEN fileuploaded_mobile = 1 THEN 'true' ELSE 'false' END AS fileuploaded_mobile,
            1 AS userstatus,
            'Login Success' AS messge
        FROM Users
        WHERE username = @Username
    END
END
