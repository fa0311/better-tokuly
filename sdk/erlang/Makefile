APP := tokuly
EBIN := ebin
ERLC := erlc
ERL := erl
ERL_LIBS := /usr/lib/erlang/lib
export ERL_LIBS
EUNIT_MODS := tokuly_json_tests, tokuly_connect_tests, tokuly_proto_tests, \
              tokuly_catalog_tests, tokuly_contract_tests

.PHONY: all compile test clean

all: compile

compile:
	mkdir -p $(EBIN)
	$(ERLC) -o $(EBIN) src/*.erl

test: compile
	$(ERLC) -o $(EBIN) test/*.erl
	$(ERL) -noshell -pa $(EBIN) -eval \
	  'case eunit:test([$(EUNIT_MODS)], [verbose]) of ok -> halt(0); _ -> halt(1) end'

clean:
	rm -rf $(EBIN)
