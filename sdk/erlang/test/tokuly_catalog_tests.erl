%% Coverage tests: the generated catalog must expose the whole API
%% surface (123 services / 1156 RPCs at generation time) without gaps.
-module(tokuly_catalog_tests).
-include_lib("eunit/include/eunit.hrl").

counts_test() ->
    ?assertEqual(123, tokuly_catalog:service_count()),
    ?assertEqual(1156, tokuly_catalog:rpc_count()),
    ?assertEqual(123, length(tokuly_catalog:services())),
    Total = lists:sum([length(tokuly_catalog:rpcs(S)) || S <- tokuly_catalog:services()]),
    ?assertEqual(1156, Total).

descriptor_sha_test() ->
    ?assertEqual(<<"42e2621cf38ffe1ee17df22abe130112efcfddefbd931aa94551f751dbf63f5d">>,
                 tokuly_catalog:descriptor_sha256()),
    ?assertEqual(tokuly_catalog:descriptor_sha256(), tokuly_types:descriptor_sha256()).

streaming_coverage_test() ->
    %% All 4 server-streaming RPCs must be present with kind server_streaming.
    ?assertEqual([<<"tokuly.geo.v1.LocationService">>,
                  <<"tokuly.media.v1.MediaService">>,
                  <<"tokuly.social.v1.FriendService">>],
                 lists:sort(tokuly_catalog:streaming_services())),
    Expected = [{<<"tokuly.geo.v1.LocationService">>, <<"WatchFriendLocations">>},
                {<<"tokuly.geo.v1.LocationService">>, <<"WatchLiveShare">>},
                {<<"tokuly.media.v1.MediaService">>, <<"WatchAsset">>},
                {<<"tokuly.social.v1.FriendService">>, <<"DiscoverNearby">>}],
    lists:foreach(fun({S, M}) ->
                          {ok, R} = tokuly_catalog:rpc(S, M),
                          ?assertEqual(server_streaming, maps:get(kind, R)),
                          ?assertEqual(true, maps:get(server_streaming, R)),
                          {ok, Path} = tokuly_catalog:path(S, M),
                          ?assertEqual(<<$/, S/binary, $/, M/binary>>, Path)
                  end, Expected).

paths_shape_test() ->
    lists:foreach(fun(S) ->
                          lists:foreach(fun(#{name := M, path := P}) ->
                                                ?assertEqual(<<$/, S/binary, $/, M/binary>>, P)
                                        end, tokuly_catalog:rpcs(S))
                  end, tokuly_catalog:services()).

service_modules_test() ->
    %% Every service maps to a generated wrapper module exposing every RPC.
    lists:foreach(fun(S) ->
                          {ok, #{module_name := ModStr, methods := Methods}} =
                              tokuly_catalog:service(S),
                          Mod = list_to_atom(ModStr),
                          ?assertEqual(S, Mod:service_name()),
                          ?assertEqual(lists:sort(Methods), lists:sort(Mod:methods())),
                          ?assert(code:ensure_loaded(Mod) =:= {module, Mod})
                  end, tokuly_catalog:services()).

message_table_test() ->
    ?assert(tokuly_types:message_count() > 3000),
    ?assert(tokuly_types:enum_count() > 200),
    {ok, _} = tokuly_types:message(<<"tokuly.identity.v1.SignInRequest">>),
    {ok, Vals} = tokuly_types:enum_values(<<"tokuly.common.v1.Visibility">>),
    ?assert(lists:member({<<"VISIBILITY_PUBLIC">>, 1}, Vals)),
    {ok, Real} = tokuly_types:real_oneofs(<<"tokuly.ask.v1.BlockSenderRequest">>),
    ?assertMatch([{<<"target">>, _}], Real),
    {ok, Synth} = tokuly_types:real_oneofs(<<"tokuly.social.v1.UpdateFollowPrefsRequest">>),
    ?assertEqual([], Synth).
