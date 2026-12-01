use strict;
use warnings;
use ExtUtils::MakeMaker;

WriteMakefile(
    NAME             => 'Tokuly',
    VERSION_FROM     => 'lib/Tokuly.pm',
    MIN_PERL_VERSION => '5.014',
    PREREQ_PM        => {
        # Core modules only: HTTP::Tiny, JSON::PP, MIME::Base64,
        # Time::HiRes, Test::More, IO::Socket::INET, File::Temp.
    },
    TEST_REQUIRES => {
        'Test::More' => 0,
    },
    test => { TESTS => 't/*.t' },
    EXE_FILES => [],
    dist      => { COMPRESS => 'gzip -9f', SUFFIX => 'gz' },
    ABSTRACT  => 'Tokuly Connect API client (Tier 2 generated dynamic SDK)',
    AUTHOR    => 'Tokuly SDK contributors',
    LICENSE   => 'mit',
);
