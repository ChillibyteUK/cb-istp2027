import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { Button } from '@wordpress/components';
import { decodeEntities } from '@wordpress/html-entities';
import PostTypePicker from './PostTypePicker';

/**
 * Pick several posts of one post type, in a chosen order, for a block
 * attribute holding an array of post IDs. Search-as-you-type to add (reusing
 * PostTypePicker), then a list with move up / move down / remove.
 *
 * @param {Object}   props
 * @param {string}   props.label    Field label.
 * @param {string}   props.postType Post type slug (e.g. 'person').
 * @param {number[]} props.value    Selected post IDs, in order.
 * @param {Function} props.onChange ( ids: number[] ) => void.
 * @param {string}   [props.help]   Optional help text.
 */
export default function PostTypeMultiPicker( { label, postType, value, onChange, help } ) {
	const ids = Array.isArray( value ) ? value : [];

	const records = useSelect(
		( select ) =>
			ids.length
				? select( coreStore ).getEntityRecords( 'postType', postType, {
						include: ids,
						per_page: 100,
						status: 'publish',
				  } )
				: [],
		[ postType, ids.join( ',' ) ]
	);

	const titleFor = ( id ) => {
		const record = ( records || [] ).find( ( post ) => post.id === id );
		return record ? decodeEntities( record.title?.rendered || '' ) || `#${ id }` : `#${ id }`;
	};

	const move = ( index, delta ) => {
		const next = [ ...ids ];
		const target = index + delta;
		if ( target < 0 || target >= next.length ) return;
		[ next[ index ], next[ target ] ] = [ next[ target ], next[ index ] ];
		onChange( next );
	};

	return (
		<div className="cb-istp2027-multi-picker">
			<PostTypePicker
				label={ label }
				postType={ postType }
				value={ 0 }
				help={ help }
				onChange={ ( id ) => {
					if ( id && ! ids.includes( id ) ) onChange( [ ...ids, id ] );
				} }
			/>
			{ ids.length > 0 && (
				<ol className="cb-istp2027-multi-picker__list">
					{ ids.map( ( id, index ) => (
						<li key={ id } className="cb-istp2027-multi-picker__item">
							<span className="cb-istp2027-multi-picker__title">{ titleFor( id ) }</span>
							<Button
								icon="arrow-up-alt2"
								label={ __( 'Move up', 'cb-istp2027' ) }
								disabled={ 0 === index }
								onClick={ () => move( index, -1 ) }
							/>
							<Button
								icon="arrow-down-alt2"
								label={ __( 'Move down', 'cb-istp2027' ) }
								disabled={ index === ids.length - 1 }
								onClick={ () => move( index, 1 ) }
							/>
							<Button
								icon="no-alt"
								label={ __( 'Remove', 'cb-istp2027' ) }
								isDestructive
								onClick={ () => onChange( ids.filter( ( other ) => other !== id ) ) }
							/>
						</li>
					) ) }
				</ol>
			) }
		</div>
	);
}
