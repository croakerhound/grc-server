-- Drop table if exists
-- DROP TABLE bdogrc.dbo.Users;

-- Create Users table
CREATE TABLE bdogrc.dbo.Users (
    id int IDENTITY(1,1) NOT NULL,
    username varchar(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    password varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    firstname varchar(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    lastname varchar(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    email varchar(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [role] varchar(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    active bit NOT NULL,
    admin bit NOT NULL,
    superuser bit NOT NULL,
    organisation_id int NULL,
    failedlogin int NOT NULL,
    currentfailedlogin int NOT NULL,
    lastlogintime varchar(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    lastattempttime varchar(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    loginip varchar(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    useragent varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    settings varchar(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    profile_pic varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    profile_pic_originalfilename varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    adminlibraryaccess bit NOT NULL,
    fileuploaded_mobile bit NOT NULL,
    CONSTRAINT PK_Users PRIMARY KEY (id),
    CONSTRAINT UQ_Users_Username UNIQUE (username)
);

-- Seed data
INSERT INTO bdogrc.dbo.Users (
    username,
    password,
    firstname,
    lastname,
    email,
    [role],
    active,
    admin,
    superuser,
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
    adminlibraryaccess,
    fileuploaded_mobile
)
VALUES (
    N'test',
    N'pass@123',                 -- Replace with hashed password in production
    N'Test',
    N'User',
    N'test@example.com',
    N'user',
    1,
    1,
    1,
    NULL,
    2,
    0,
    N'1764850072705',
    N'2025-12-04 12:07:52',
    N'106.51.73.130',
    N'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
    NULL,
    NULL,
    NULL,
    0,
    0
);
