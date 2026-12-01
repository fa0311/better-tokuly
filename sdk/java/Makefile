JAVAC ?= javac
JAVA ?= java

MAIN_SOURCES := $(shell find src/main/java -name '*.java')
TEST_SOURCES := $(shell find src/test/java -name '*.java')
EXAMPLE_SOURCES := $(shell find examples -name '*.java')

.PHONY: build test example clean

build:
	mkdir -p build/classes
	$(JAVAC) --release 11 -Xlint:all -d build/classes $(MAIN_SOURCES)

test: build
	mkdir -p build/test-classes
	$(JAVAC) --release 11 -Xlint:all -cp build/classes -d build/test-classes $(TEST_SOURCES)
	$(JAVA) -cp build/classes:build/test-classes dev.tokuly.sdk.TokulyClientTest

example: build
	mkdir -p build/example-classes
	$(JAVAC) --release 11 -Xlint:all -cp build/classes -d build/example-classes $(EXAMPLE_SOURCES)

clean:
	rm -rf build
